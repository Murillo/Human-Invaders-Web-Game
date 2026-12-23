import SpaceCraftModel from './SpaceCraft.glb';
import SpaceShuttle from './Aurora.glb';
import explosion from './explosion.png';
import particle from './particle.png';

export const MODEL = {
    spaceCraft: {
        name: 'SpaceCraft',
        path: SpaceCraftModel,
    },
    spaceShuttle: {
        name: 'SpaceShuttle',
        path: SpaceShuttle,
    },
    stars: {
        name: 'Stars',
        path: particle,
    },
};

export const FONTS = {
    helvetiker:
        'https://cdn.rawgit.com/mrdoob/three.js/master/examples/fonts/helvetiker_regular.typeface.json',
};

export const SPRITES = {
    explosion: {
        name: 'Explosion',
        path: explosion,
        totalFrames: 10,
        // Horizontal boundaries of the unevenly spaced frames, in pixels.
        frameEdges: [86, 184, 314, 467, 618, 790, 929, 1069, 1208, 1340, 1490],
        frameWidth: 192,
        frameHeight: 192,
        startX: 0,
        startY: 400,
        rows: 1,
        columns: 10,
    },
};
