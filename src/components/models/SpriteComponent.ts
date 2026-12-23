import * as THREE from 'three';
import { GameComponentBase } from '../GameComponentBase';
import { ISpriteSheetConfig } from '../interfaces/ISpriteSheetConfig';

/** Plays independent one-shot animations from a shared sprite sheet. */
export class SpriteComponent extends GameComponentBase {
    private readonly frameIntervalMs: number;
    private readonly scale = new THREE.Vector2(1, 1);
    private readonly active = new Map<THREE.Sprite, number>();
    private texture?: THREE.Texture;
    private scene?: THREE.Scene;

    constructor(private readonly config: ISpriteSheetConfig, framesPerSecond = 12) {
        super();
        this.frameIntervalMs = 1000 / framesPerSecond;
    }

    public async load(scene: THREE.Scene): Promise<void> {
        this.scene = scene;
        this.texture = await new THREE.TextureLoader().loadAsync(this.config.path);
        this.texture.colorSpace = THREE.SRGBColorSpace;
        this.texture.generateMipmaps = false;
        this.texture.minFilter = THREE.LinearFilter;
    }

    public setScale(scale: THREE.Vector2): void {
        this.scale.copy(scale);
    }

    public playOnce(position: THREE.Vector3): void {
        if (!this.texture || !this.scene) return;

        // Each animation needs independent UV offsets, even for simultaneous hits.
        const material = new THREE.SpriteMaterial({
            map: this.texture.clone(),
            depthWrite: false,
        });
        const sprite = new THREE.Sprite(material);
        sprite.position.copy(position);
        this.setFrame(sprite, 0);
        this.scene.add(sprite);
        this.active.set(sprite, performance.now());
    }

    public update(): void {
        const now = performance.now();
        for (const [sprite, start] of this.active) {
            const frame = Math.floor((now - start) / this.frameIntervalMs);
            if (frame < this.config.totalFrames) {
                this.setFrame(sprite, frame);
                continue;
            }
            sprite.removeFromParent();
            sprite.material.map?.dispose();
            sprite.material.dispose();
            this.active.delete(sprite);
        }
    }

    private setFrame(sprite: THREE.Sprite, frame: number): void {
        const map = sprite.material.map!;
        const { frameEdges, columns, startX, startY, frameWidth, frameHeight } = this.config;
        const x = frameEdges ? frameEdges[frame] : startX + (frame % columns) * frameWidth;
        const y = startY + Math.floor(frame / columns) * frameHeight;
        const width = frameEdges ? frameEdges[frame + 1] - x : frameWidth;
        map.repeat.set(width / map.image.width, frameHeight / map.image.height);
        map.offset.set(x / map.image.width, 1 - (y + frameHeight) / map.image.height);
        sprite.scale.set(this.scale.x * width / frameWidth, this.scale.y, 1);
    }
}
