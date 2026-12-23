import { SpaceComponentBase } from './SpaceComponentBase.js';
import { Box3, MathUtils, Scene, Vector3 } from 'three';
import { Random } from '../../util/Random.js';
import { MODEL } from '../../library/game/assets.js';
import { IDispose } from '../interfaces/IDispose.js';

/**
 * Class to represent the earth space shuttle model and its animations, such as position, rotation, etc.
 */
export class SpaceShuttleComponent extends SpaceComponentBase implements IDispose {
    private _position: Vector3;

    /**
     * Constructor to create the space shuttle model.
     * @param {Vector3} position initial position of the space shuttle.
     */
    constructor(position: Vector3 = new Vector3(0, 0, 0), speed: number = 0.01) {
        super();
        this._position = position;
        this._speed = speed;
    }

    public async load(scene: Scene): Promise<void> {
        this._scene = scene;
        const gltf = await this.loader.loadAsync(MODEL.spaceShuttle.path);
        this.object = gltf.scene;
        this.object.position.set(this._position.x, this._position.y, this._position.z);
        this._scene.add(this.object);
    }

    public update(): void {
        this.object.position.z += this._speed;
        this.positions = this.object.position;
    }

    public static async create(
        scene: Scene,
        limitPosition: THREE.Vector3[],
        starBounds: Box3,
        speed: number = 0.05
    ): Promise<SpaceShuttleComponent> {
        const spaceShuttle = new SpaceShuttleComponent(new Vector3(), speed);
        await spaceShuttle.load(scene);

        // Keep the entire model inside the star field, even when the camera tracks past it.
        const hull = new Box3().setFromObject(spaceShuttle.model);
        const spawnCoordinate = (axis: 'x' | 'z') => {
            const min = starBounds.min[axis] - hull.min[axis];
            const max = starBounds.max[axis] - hull.max[axis];
            if (axis === 'x') {
                // Reserve 25% on each side and shift the spawn interval inward as a unit.
                const margin = (starBounds.max.x - starBounds.min.x) * 0.25;
                const left = min + margin;
                const right = max - margin;
                if (left >= right) return (min + max) / 2;

                const width = Math.min(limitPosition[1].x - limitPosition[0].x, right - left);
                const x = MathUtils.clamp(limitPosition[0].x, left, right - width);
                // Averaging two draws favors the middle of the available interval.
                return x + width * ((Math.random() + Math.random()) / 2);
            }
            const start = MathUtils.clamp(limitPosition[0][axis], min, max);
            const end = MathUtils.clamp(limitPosition[1][axis], min, max);
            return MathUtils.randFloat(start, end);
        };
        spaceShuttle.model.position.set(
            spawnCoordinate('x'),
            Random.getNumber(limitPosition[0].y, limitPosition[1].y),
            spawnCoordinate('z')
        );
        spaceShuttle.positions = spaceShuttle.model.position;
        return spaceShuttle;
    }
}
