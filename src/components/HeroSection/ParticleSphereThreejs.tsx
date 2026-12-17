import type React from "react";
import { useEffect, useRef } from "react";
import * as THREE from "three";

let globalRenderer: THREE.WebGLRenderer | null = null;

type ParticleSphereProps = {
	parentRef: React.RefObject<HTMLDivElement | null>;
	brightness?: number;
	contrast?: number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function applyGamma(v: number, gamma = 0.8) {
	return Math.pow(v, gamma);
}

function applyBC(v: number, brightness: number, contrast: number) {
	const x = v * brightness;
	const c = (x - 0.5) * contrast + 0.5;
	return c / (1 + Math.abs(c));
}

function saturate(r: number, g: number, b: number, f = 1.3) {
	const gray = (r + g + b) / 3;
	return [
		clamp01(gray + (r - gray) * f),
		clamp01(gray + (g - gray) * f),
		clamp01(gray + (b - gray) * f),
	];
}

function rgbToHsv(r: number, g: number, b: number) {
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const delta = max - min;
	let h = 0;

	if (delta !== 0) {
		if (max === r) h = ((g - b) / delta) % 6;
		else if (max === g) h = (b - r) / delta + 2;
		else h = (r - g) / delta + 4;
		h /= 6;
		if (h < 0) h += 1;
	}

	return { h, s: max === 0 ? 0 : delta / max };
}

function isOcean(r: number, g: number, b: number) {
	const { h, s } = rgbToHsv(r, g, b);
	return h > 0.5 && h < 0.75 && b > r && b > g && s > 0.2;
}

export default function ParticleSphere({
	parentRef,
	brightness = 1.4,
	contrast = 1.5,
}: ParticleSphereProps): React.JSX.Element {
	const mountRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!parentRef.current || !mountRef.current) return;

		const parent = parentRef.current;
		const mount = mountRef.current;

		const width = mount.clientWidth;
		const height = mount.clientHeight;
		if (width === 0 || height === 0) return;

		if (globalRenderer) {
			try {
				globalRenderer.forceContextLoss();
				globalRenderer.dispose();
			} catch (error) {
				console.warn('Failed to clean up global renderer context:', error);
			}
			globalRenderer = null;
		}

		const scene = new THREE.Scene();

		const camera = new THREE.PerspectiveCamera(
			75,
			width / height,
			0.1,
			1000,
		);
		camera.position.z = 4.4;

		const renderer = new THREE.WebGLRenderer({
			antialias: true,
			alpha: true,
			powerPreference: "high-performance",
		});

		renderer.setSize(width, height);
		renderer.setClearColor(0x000000, 0);
		renderer.setPixelRatio(1);
		renderer.outputColorSpace = THREE.SRGBColorSpace;

		mount.innerHTML = "";
		mount.appendChild(renderer.domElement);

		globalRenderer = renderer;

		const particleCount = 12000;
		const radius = 2.5;

		const geometry = new THREE.BufferGeometry();
		const positions = new Float32Array(particleCount * 3);

		const phi = Math.PI * (3 - Math.sqrt(5));
		for (let i = 0; i < particleCount; i++) {
			const y = 1 - (i / (particleCount - 1)) * 2;
			const r = Math.sqrt(1 - y * y);
			const theta = phi * i;

			const x = Math.cos(theta) * r * radius;
			const z = Math.sin(theta) * r * radius;

			positions.set([x, y * radius, z], i * 3);
		}

		geometry.setAttribute(
			"position",
			new THREE.BufferAttribute(positions, 3),
		);

		const material = new THREE.PointsMaterial({
			size: 0.035,
			vertexColors: true,
			transparent: true,
			opacity: 0.9,
			blending: THREE.AdditiveBlending,
			depthWrite: true,
		});

		const points = new THREE.Points(geometry, material);
		scene.add(points);

		const colors = new Uint8Array(particleCount * 3).fill(255);
		const colorAttribute = new THREE.BufferAttribute(colors, 3, true);
		geometry.setAttribute(
			"color",
			colorAttribute,
		);
		let isDisposed = false;

		fetch("/earth-particle-samples.bin")
			.then((response) => {
				if (!response.ok) {
					throw new Error(`Earth particle samples returned ${response.status}`);
				}
				return response.arrayBuffer();
			})
			.then((buffer) => {
				if (isDisposed) return;
				if (buffer.byteLength !== particleCount * 3) {
					throw new Error("Earth particle sample data has an invalid length");
				}

				const samples = new Uint8Array(buffer);
				for (let i = 0; i < particleCount; i++) {
					let r = applyGamma(samples[i * 3] / 255);
					let g = applyGamma(samples[i * 3 + 1] / 255);
					let b = applyGamma(samples[i * 3 + 2] / 255);

					r = applyBC(r, brightness, contrast);
					g = applyBC(g, brightness, contrast);
					b = applyBC(b, brightness, contrast);
					[r, g, b] = saturate(r, g, b);

					if (isOcean(r, g, b)) {
						colors.set([13, 64, 191], i * 3);
					} else {
						colors.set(
							[
								Math.round(clamp01(r * 1.2 + 0.1) * 255),
								Math.round(clamp01(g * 1.3 + 0.1) * 255),
								Math.round(clamp01(b * 0.7) * 255),
							],
							i * 3,
						);
					}
				}
				colorAttribute.needsUpdate = true;
			})
			.catch((error: unknown) => {
				if (!isDisposed) {
					console.error("Failed to load pre-sampled Earth samples:", error);
				}
			});

		let targetX = 0;
		let targetY = 0;
		let currentX = 0;
		let currentY = 0;

		function handleMouseMove(e: MouseEvent) {
			const rect = parent.getBoundingClientRect();
			const x = (e.clientX - rect.left) / rect.width;
			const y = (e.clientY - rect.top) / rect.height;

			targetY = (x * 2 - 1) * 0.8;
			targetX = (y * 2 - 1) * 0.4;
		}

		parent.addEventListener("mousemove", handleMouseMove);

		let animationId = 0;
		let lastTime = performance.now();

		const pointsTilt = [Math.PI * 0.1, 0, 0];

		function animate() {
			animationId = requestAnimationFrame(animate);

			const now = performance.now();
			const delta = (now - lastTime) / 1000;
			lastTime = now;

			const lerp = 1 - Math.pow(0.001, delta);

			currentX += (targetX - currentX) * lerp;
			currentY += (targetY - currentY) * lerp;

			const time = now * 0.001;

			points.rotation.x = currentX + pointsTilt[0];
			points.rotation.y = currentY + time * 0.15;

			renderer.render(scene, camera);
		}

		animate();

		function handleResize() {
			const w = parent.offsetWidth;
			const h = parent.offsetHeight;
			if (w === 0 || h === 0) return;

			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			renderer.setSize(w, h, false);
		}

		window.addEventListener("resize", handleResize);

		return () => {
			isDisposed = true;
			cancelAnimationFrame(animationId);
			window.removeEventListener("resize", handleResize);
			parent.removeEventListener("mousemove", handleMouseMove);

			geometry.dispose();
			material.dispose();
			try {
				renderer.forceContextLoss();
				renderer.dispose();
			} catch (error) {
				console.warn('Failed to clean up renderer context:', error);
			}

			if (mount.contains(renderer.domElement)) {
				mount.removeChild(renderer.domElement);
			}

			if (globalRenderer === renderer) globalRenderer = null;
		};
	}, [parentRef, brightness, contrast]);

	return <div ref={mountRef} style={{ width: "100%", aspectRatio: "1/1" }} />;
}
