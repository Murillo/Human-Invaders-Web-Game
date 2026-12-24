import { Game } from './Game';

// Start the game
const startButton = document.querySelector('.container li a');
const menuOptions = startButton.closest('ul');
const loadStatus = document.getElementById('loadStatus');

startButton.addEventListener('click', async (event) => {
    event.preventDefault();
    if (menuOptions.hidden) return;

    menuOptions.hidden = true;
    loadStatus.classList.add('loading');
    loadStatus.textContent = 'Loading...';

    const htmlContainer = document.getElementById('game');
    const menuPageContainer = document.getElementById('menuContainer');
    const gamePageContainer = document.getElementById('gameContainer');
    try {
        // Let the browser paint the loader before initializing WebGL.
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const game = new Game(htmlContainer);
        await game.load();
        menuPageContainer.classList.add('hidden');
        gamePageContainer.classList.remove('hidden');
        closeModal();
        game.start();
        loadStatus.textContent = '';
    } catch (error) {
        console.error('Failed to start the game!', error);
        htmlContainer.replaceChildren();
        gamePageContainer.classList.add('hidden');
        menuPageContainer.classList.remove('hidden');
        menuOptions.hidden = false;
        loadStatus.textContent = 'Could not start the game. Please try again.';
        startButton.focus();
    } finally {
        loadStatus.classList.remove('loading');
    }
});

// Open the about modal
var aboutButton = document.querySelector('.container li a.open-modal');
aboutButton.addEventListener('click', function () {
    var modal = document.getElementById('modal');
    modal.style.display = 'block';
});

// Close the about modal
var closeModalButton = document.querySelector('#modal .modal-close');
closeModalButton.addEventListener('click', function () {
    closeModal();
});

function closeModal() {
    var modal = document.getElementById('modal');
    modal.style.display = 'none';
}
