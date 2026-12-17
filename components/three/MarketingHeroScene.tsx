"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useReducedMotion } from "framer-motion";

export interface MarketingHeroSceneProps {
  variant?: "hero" | "cta";
  className?: string;
}

interface GraphNodeData {
  id: number;
  position: THREE.Vector3;
  baseScale: number;
  color: THREE.Color;
  isCycleNode: boolean;
  label?: string;
}

interface GraphEdgeData {
  from: number;
  to: number;
  isCycleEdge: boolean;
  speed: number;
  phase: number;
}

interface BuiltGraphData {
  nodes: GraphNodeData[];
  edges: GraphEdgeData[];
  starPositions: Float32Array;
}

// Dark-mode 3D tokens per files/design.md §1 & §5 (Three.js materials require concrete values)
const TOKEN_BG = "#0A0C10";
const TOKEN_PRIMARY = "#3DDC97";
const TOKEN_ACCENT = "#7C9CFF";
const TOKEN_WARNING = "#F2B84B";
const TOKEN_DANGER = "#F0576B";

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildGraphData(nodeCount: number, seed: number): BuiltGraphData {
  const rand = createSeededRandom(seed);
  const clusters = [
    new THREE.Vector3(-2.6, 0.9, 0.4),
    new THREE.Vector3(2.4, 1.1, -0.5),
    new THREE.Vector3(0.3, -1.7, 0.8),
    new THREE.Vector3(-0.2, 0.5, -2.2),
  ];

  const primary = new THREE.Color(TOKEN_PRIMARY);
  const warning = new THREE.Color(TOKEN_WARNING);
  const danger = new THREE.Color(TOKEN_DANGER);

  const labelNodes: Record<number, string> = {
    2: "middleware.ts",
    14: "lib/ai/summarize.ts",
    27: "models/Module.ts",
  };

  const nodes: GraphNodeData[] = [];
  const cycleNodeIndices = [0, 1, 2];

  for (let i = 0; i < nodeCount; i++) {
    const isCycle = cycleNodeIndices.includes(i);
    const cluster = isCycle ? clusters[3] : clusters[i % clusters.length];

    const angle = rand() * Math.PI * 2;
    const radius = isCycle ? 0.85 + rand() * 0.3 : 0.45 + rand() * 1.95;
    const yOffset = (rand() - 0.5) * (isCycle ? 0.9 : 2.1);

    const pos = new THREE.Vector3(
      cluster.x + Math.cos(angle) * radius,
      cluster.y + yOffset,
      cluster.z + Math.sin(angle) * radius,
    );

    const complexity = isCycle ? 0.92 : rand();
    let color: THREE.Color;
    if (complexity > 0.84) {
      color = danger.clone();
    } else if (complexity > 0.54) {
      color = warning.clone().lerp(danger, (complexity - 0.54) / 0.3);
    } else {
      color = primary.clone().lerp(warning, complexity / 0.54);
    }

    nodes.push({
      id: i,
      position: pos,
      baseScale: isCycle ? 0.145 : 0.065 + rand() * 0.095,
      color,
      isCycleNode: isCycle,
      label: labelNodes[i],
    });
  }

  const edges: GraphEdgeData[] = [];
  const edgeSet = new Set<string>();

  const pushEdge = (from: number, to: number, isCycleEdge = false) => {
    if (from === to) return;
    const key = `${from}->${to}`;
    if (edgeSet.has(key)) return;
    edgeSet.add(key);
    edges.push({
      from,
      to,
      isCycleEdge,
      speed: 0.22 + rand() * 0.25,
      phase: rand(),
    });
  };

  // Explicit circular dependency loop: 0 -> 1 -> 2 -> 0
  if (nodeCount >= 3) {
    pushEdge(0, 1, true);
    pushEdge(1, 2, true);
    pushEdge(2, 0, true);
  }

  // Intra-cluster and cross-cluster edges
  for (let i = 0; i < nodeCount; i++) {
    const linkCount = i % 7 === 0 ? 3 : 1 + Math.floor(rand() * 2);
    for (let k = 0; k < linkCount; k++) {
      const target =
        rand() < 0.72
          ? Math.min(nodeCount - 1, Math.max(0, i + 1 + Math.floor(rand() * 4)))
          : Math.floor(rand() * nodeCount);
      pushEdge(i, target, false);
    }
  }

  const starCount = 260;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (rand() - 0.5) * 24;
    starPositions[i * 3 + 1] = (rand() - 0.5) * 16;
    starPositions[i * 3 + 2] = (rand() - 0.5) * 18 - 3;
  }

  return { nodes, edges, starPositions };
}

function createHaloTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,0.95)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.45)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

interface GraphRigProps {
  graph: BuiltGraphData;
  showParticles: boolean;
  showLabels: boolean;
  reducedMotion: boolean;
}

function GraphRig({ graph, showParticles, showLabels, reducedMotion }: GraphRigProps) {
  const groupRef = useRef<THREE.Group>(null);
  const nodesMeshRef = useRef<THREE.InstancedMesh>(null);
  const halosMeshRef = useRef<THREE.InstancedMesh>(null);
  const particlesMeshRef = useRef<THREE.InstancedMesh>(null);
  const starsRef = useRef<THREE.Points>(null);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const haloTexture = useMemo(() => createHaloTexture(), []);

  useEffect(() => {
    return () => {
      haloTexture?.dispose();
    };
  }, [haloTexture]);

  const { normalEdgeGeometry, cycleEdgeGeometry, activeEdgeGeometry } = useMemo(() => {
    const normalPositions: number[] = [];
    const cyclePositions: number[] = [];
    const activePositions: number[] = [];

    for (const edge of graph.edges) {
      const a = graph.nodes[edge.from].position;
      const b = graph.nodes[edge.to].position;
      const isHoveredEdge =
        hoveredIdx !== null && (edge.from === hoveredIdx || edge.to === hoveredIdx);

      if (isHoveredEdge) {
        activePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      } else if (edge.isCycleEdge) {
        cyclePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      } else {
        normalPositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }

    const mkGeom = (arr: number[]) => {
      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
      return geom;
    };

    return {
      normalEdgeGeometry: mkGeom(normalPositions),
      cycleEdgeGeometry: mkGeom(cyclePositions),
      activeEdgeGeometry: mkGeom(activePositions),
    };
  }, [graph, hoveredIdx]);

  useEffect(() => {
    return () => {
      normalEdgeGeometry.dispose();
      cycleEdgeGeometry.dispose();
      activeEdgeGeometry.dispose();
    };
  }, [normalEdgeGeometry, cycleEdgeGeometry, activeEdgeGeometry]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particleTemp = useMemo(() => new THREE.Vector3(), []);

  // Populate initial node + halo transforms and colors
  useEffect(() => {
    if (!nodesMeshRef.current || !halosMeshRef.current) return;

    graph.nodes.forEach((node, idx) => {
      const scaleMultiplier = hoveredIdx === idx ? 1.48 : 1;
      dummy.position.copy(node.position);
      dummy.scale.setScalar(node.baseScale * scaleMultiplier);
      dummy.updateMatrix();
      nodesMeshRef.current?.setMatrixAt(idx, dummy.matrix);
      nodesMeshRef.current?.setColorAt(idx, node.color);

      dummy.scale.setScalar(node.baseScale * (hoveredIdx === idx ? 5.8 : 3.6));
      dummy.updateMatrix();
      halosMeshRef.current?.setMatrixAt(idx, dummy.matrix);
      halosMeshRef.current?.setColorAt(idx, node.color);
    });

    nodesMeshRef.current.instanceMatrix.needsUpdate = true;
    if (nodesMeshRef.current.instanceColor) nodesMeshRef.current.instanceColor.needsUpdate = true;

    halosMeshRef.current.instanceMatrix.needsUpdate = true;
    if (halosMeshRef.current.instanceColor) halosMeshRef.current.instanceColor.needsUpdate = true;
  }, [graph, hoveredIdx, dummy]);

  // Animation loop
  useFrame((state, delta) => {
    if (reducedMotion) return;

    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.11;
      // Subtle pointer-driven tilt
      const targetX = state.pointer.y * 0.18;
      const targetZ = -state.pointer.x * 0.12;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        dt * 3,
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        targetZ,
        dt * 3,
      );
    }

    // Damped camera parallax
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      state.pointer.x * 0.55,
      dt * 2.5,
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      state.pointer.y * 0.35 + 0.15,
      dt * 2.5,
    );
    state.camera.lookAt(0, 0, 0);

    if (starsRef.current) {
      starsRef.current.rotation.y -= dt * 0.015;
    }

    // Animate glowing particles flowing along edges
    if (showParticles && particlesMeshRef.current) {
      const elapsed = state.clock.elapsedTime;
      graph.edges.forEach((edge, idx) => {
        const t = (elapsed * edge.speed + edge.phase) % 1;
        const a = graph.nodes[edge.from].position;
        const b = graph.nodes[edge.to].position;
        particleTemp.lerpVectors(a, b, t);

        dummy.position.copy(particleTemp);
        dummy.scale.setScalar(edge.isCycleEdge ? 0.038 : 0.024);
        dummy.updateMatrix();
        particlesMeshRef.current?.setMatrixAt(idx, dummy.matrix);
      });
      particlesMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (typeof e.instanceId === "number") {
      setHoveredIdx(e.instanceId);
    }
  };

  const labeledNodes = useMemo(
    () => graph.nodes.filter((n) => typeof n.label === "string"),
    [graph.nodes],
  );

  return (
    <>
      <color attach="background" args={[TOKEN_BG]} />
      <fog attach="fog" args={[TOKEN_BG, 6.5, 16]} />

      <ambientLight intensity={0.6} />
      <pointLight position={[5, 6, 5]} intensity={1.8} color={TOKEN_PRIMARY} />
      <pointLight position={[-5, -4, 3]} intensity={1.2} color={TOKEN_ACCENT} />

      {/* Subtle starfield */}
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[graph.starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.035}
          color={TOKEN_ACCENT}
          transparent
          opacity={0.35}
          sizeAttenuation
        />
      </points>

      <group ref={groupRef}>
        {/* Edges */}
        <lineSegments geometry={normalEdgeGeometry}>
          <lineBasicMaterial color={TOKEN_ACCENT} transparent opacity={0.38} />
        </lineSegments>

        {/* Circular dependency danger loop edges */}
        <lineSegments geometry={cycleEdgeGeometry}>
          <lineBasicMaterial color={TOKEN_DANGER} transparent opacity={0.85} />
        </lineSegments>

        {/* Highlighted connected edges on hover */}
        {hoveredIdx !== null && (
          <lineSegments geometry={activeEdgeGeometry}>
            <lineBasicMaterial color={TOKEN_PRIMARY} transparent opacity={0.95} />
          </lineSegments>
        )}

        {/* Fake bloom soft halos via additive sprite plane spheres */}
        <instancedMesh
          ref={halosMeshRef}
          args={[undefined, undefined, graph.nodes.length]}
          frustumCulled={false}
        >
          <sphereGeometry args={[1, 12, 12]} />
          <meshBasicMaterial
            map={haloTexture ?? undefined}
            transparent
            opacity={0.22}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </instancedMesh>

        {/* Primary graph nodes */}
        <instancedMesh
          ref={nodesMeshRef}
          args={[undefined, undefined, graph.nodes.length]}
          onPointerMove={handlePointerMove}
          onPointerOut={() => setHoveredIdx(null)}
        >
          <sphereGeometry args={[1, 18, 18]} />
          <meshStandardMaterial
            roughness={0.25}
            metalness={0.35}
            emissive="#1a2232"
            emissiveIntensity={0.45}
            toneMapped={false}
          />
        </instancedMesh>

        {/* Flowing edge particles */}
        {showParticles && (
          <instancedMesh
            ref={particlesMeshRef}
            args={[undefined, undefined, graph.edges.length]}
            frustumCulled={false}
          >
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color={TOKEN_ACCENT} transparent opacity={0.88} toneMapped={false} />
          </instancedMesh>
        )}

        {/* Floating monospace module path labels */}
        {showLabels &&
          labeledNodes.map((node, index) => (
            <Html
              key={node.id}
              position={[node.position.x, node.position.y + 0.28, node.position.z]}
              center
              distanceFactor={8}
              className="pointer-events-none select-none"
            >
              <div
                className={`rounded-full border px-2 py-0.5 font-mono text-[10px] whitespace-nowrap backdrop-blur-md transition-opacity duration-700 ${
                  node.isCycleNode
                    ? "border-danger/45 bg-background/85 text-danger"
                    : index % 2 === 0
                      ? "border-primary/40 bg-background/85 text-primary"
                      : "border-accent/40 bg-background/85 text-accent"
                }`}
              >
                {node.label}
              </div>
            </Html>
          ))}
      </group>
    </>
  );
}

export function MarketingHeroScene({ variant = "hero", className = "" }: MarketingHeroSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [lowPower] = useState(() => {
    if (typeof window === "undefined") return false;
    const isSmall = window.innerWidth < 768;
    const lowCores =
      typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4;
    return isSmall || lowCores;
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const nodeCount = variant === "cta" ? 36 : lowPower ? 32 : 82;
  const seed = variant === "cta" ? 4099 : 1337;
  const graph = useMemo(() => buildGraphData(nodeCount, seed), [nodeCount, seed]);

  const shouldAnimate = inView && tabVisible && !reducedMotion;

  return (
    <div ref={containerRef} className={`relative h-full w-full ${className}`}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.2, variant === "cta" ? 7.2 : 6.4], fov: 46 }}
        frameloop={shouldAnimate ? "always" : "demand"}
        gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      >
        <GraphRig
          graph={graph}
          showParticles={!lowPower && variant === "hero"}
          showLabels={variant === "hero"}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
