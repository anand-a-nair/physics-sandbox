import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { PhysicsObject } from '../core/PhysicsObject';

export class SceneRenderer {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly meshes = new Map<string, THREE.Mesh>();

  constructor(container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x05070d);

    this.camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      2000,
    );
    this.camera.position.set(0, 28, 55);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    this.scene.add(new THREE.PointLight(0xfff2cc, 1500, 0, 2));
    this.scene.add(createStarfield());

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  render(objects: PhysicsObject[]): void {
    const seen = new Set<string>();

    for (const obj of objects) {
      seen.add(obj.id);
      let mesh = this.meshes.get(obj.id);
      if (!mesh) {
        mesh = this.createMesh(obj);
        this.meshes.set(obj.id, mesh);
        this.scene.add(mesh);
      }
      mesh.position.set(obj.position.x, obj.position.y, obj.position.z);
    }

    // Reset creates bodies with fresh ids, so drop meshes for vanished objects.
    for (const [id, mesh] of this.meshes) {
      if (!seen.has(id)) {
        this.scene.remove(mesh);
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
        this.meshes.delete(id);
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  private createMesh(obj: PhysicsObject): THREE.Mesh {
    const geometry = new THREE.SphereGeometry(obj.radius, 32, 16);
    const material = new THREE.MeshStandardMaterial({
      color: obj.color,
      roughness: 0.7,
      metalness: 0.1,
      emissive: obj.emissive ?? 0x000000,
      emissiveIntensity: obj.emissive ? 1.2 : 0,
    });
    return new THREE.Mesh(geometry, material);
  }
}

function createStarfield(count = 800, radius = 500): THREE.Points {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi);
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0x9aa7c7,
    size: 1.5,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.8,
  });

  return new THREE.Points(geometry, material);
}
