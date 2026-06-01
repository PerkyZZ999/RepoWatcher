import React, { useEffect, useRef } from "react";

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  pulsePhase: number;
  pulseSpeed: number;
}

export function NetworkBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let nodes: Node[] = [];
    const connectionDistance = 110;
    const mouseConnectionDistance = 160;

    // Harmonized colors representing RepoWatcher earth-tones
    const jadeColor = "rgba(76, 166, 121, "; // Forest Jade
    const copperColor = "rgba(217, 141, 91, "; // Warm Copper
    const sageColor = "rgba(138, 154, 134, "; // Sage Gray

    // Initialize nodes based on viewport size to avoid performance bottlenecks
    const initNodes = () => {
      const width = (canvas.width = window.innerWidth);
      const height = (canvas.height = window.innerHeight);

      // Calibrate quantity to screen area (approx 1 node per 18,000 pixels)
      const count = Math.min(80, Math.floor((width * height) / 18000));
      nodes = [];

      for (let i = 0; i < count; i++) {
        // Choose node category
        const rand = Math.random();
        let colorTemplate = sageColor;
        let radius = Math.random() * 1.5 + 0.8;

        if (rand > 0.7) {
          colorTemplate = jadeColor;
          radius = Math.random() * 2 + 1.2;
        } else if (rand > 0.4) {
          colorTemplate = copperColor;
          radius = Math.random() * 1.8 + 1;
        }

        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          radius,
          color: colorTemplate,
          pulsePhase: Math.random() * Math.PI * 2,
          pulseSpeed: 0.015 + Math.random() * 0.02,
        });
      }
    };

    // Resize handler
    const handleResize = () => {
      initNodes();
    };

    // Track mouse coordinates globally on window to prevent interaction hijacking
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    // Bind listeners
    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);

    // Initial setup
    initNodes();

    // Main animation loop
    const animate = () => {
      const width = canvas.width;
      const height = canvas.height;

      // Subtle feedback fade background to prevent trails while preserving crisp lines
      ctx.clearRect(0, 0, width, height);

      // Render and update nodes
      const mouse = mouseRef.current;

      // Update node positions and pulse phase
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;
        node.pulsePhase += node.pulseSpeed;

        // Bounce off canvas boundaries with elastic dampening
        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;

        // Keep inside bounds
        node.x = Math.max(0, Math.min(width, node.x));
        node.y = Math.max(0, Math.min(height, node.y));

        // Draw node with organic pulse opacity scaling
        const pulse = Math.sin(node.pulsePhase) * 0.3 + 0.7; // Pulse between 0.4 and 1.0
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${node.color}${pulse * 0.45})`;
        ctx.fill();
      });

      // Draw mesh connection lines
      for (let i = 0; i < nodes.length; i++) {
        const nodeA = nodes[i];

        // Draw line to other nodes if close enough
        for (let j = i + 1; j < nodes.length; j++) {
          const nodeB = nodes[j];
          const dx = nodeA.x - nodeB.x;
          const dy = nodeA.y - nodeB.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < connectionDistance * connectionDistance) {
            const dist = Math.sqrt(distSq);
            // Alpha gets higher as nodes get closer
            const alpha = (1 - dist / connectionDistance) * 0.18;

            ctx.beginPath();
            ctx.moveTo(nodeA.x, nodeA.y);
            ctx.lineTo(nodeB.x, nodeB.y);

            // Choose link color based on types
            if (nodeA.color === jadeColor && nodeB.color === jadeColor) {
              ctx.strokeStyle = `rgba(76, 166, 121, ${alpha})`;
            } else if (nodeA.color === copperColor || nodeB.color === copperColor) {
              ctx.strokeStyle = `rgba(217, 141, 91, ${alpha})`;
            } else {
              ctx.strokeStyle = `rgba(34, 41, 48, ${alpha})`;
            }

            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }

        // Draw connection to user mouse if close enough and mouse is active
        if (mouse.active) {
          const dx = nodeA.x - mouse.x;
          const dy = nodeA.y - mouse.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < mouseConnectionDistance * mouseConnectionDistance) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / mouseConnectionDistance) * 0.28;

            ctx.beginPath();
            ctx.moveTo(nodeA.x, nodeA.y);
            ctx.lineTo(mouse.x, mouse.y);

            // Highlight link to mouse using soft glow
            ctx.strokeStyle =
              nodeA.color === jadeColor
                ? `rgba(76, 166, 121, ${alpha})`
                : nodeA.color === copperColor
                  ? `rgba(217, 141, 91, ${alpha})`
                  : `rgba(138, 154, 134, ${alpha})`;

            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      animationId = requestAnimationFrame(animate);
    };

    // Start rendering
    animate();

    // Cleanup resources on unmount
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none block z-0 opacity-40 select-none"
      style={{ mixBlendMode: "screen" }}
    />
  );
}
