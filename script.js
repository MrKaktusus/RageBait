"use strict";

const screen = document.getElementById("screen");
const fill = document.getElementById("fill");
const title = document.getElementById("title");
const loadingMessage = document.getElementById("loadingMessage");
const blueScreen = document.getElementById("blueScreen");
const gameStatus = document.getElementById("gameStatus");
const balls = [];
const colors = ["#38bdf8", "#fb7185", "#a78bfa", "#facc15", "#34d399", "#fb923c"];
const taunts = [
	"To prawie gotowe. Prawie.",
	"Pakowanie jednej ostatniej bitówki...",
	"Postęp: podejrzanie stabilny.",
	"Nie, nie możesz przyspieszyć.",
	"99% to też bardzo konkretna liczba.",
	"Analizowanie Twojego cierpliwego spojrzenia...",
	"Sprawdzanie, czy na pewno kliknąłeś...",
	"Prawie... zaraz... prawie."
];

for (let i = 0; i < 14; i = i + 1) {
	const ball = document.createElement("div");
	ball.className = "ball";
	ball.style.width = ball.style.height = `${10 + (i % 4) * 5}px`;
	ball.style.background = colors[i % colors.length];
	ball.style.color = colors[i % colors.length];
	ball.style.display = "none";
	screen.appendChild(ball);
	balls.push({
		el: ball,
		x: Math.random() * (window.innerWidth - 30),
		y: Math.random() * (window.innerHeight - 30),
		vx: (1.2 + Math.random() * 2.2) * (i % 2 ? 1 : -1),
		vy: (1.1 + Math.random() * 2) * (i % 3 ? 1 : -1)
	});
}

function moveBalls() {
	for (const b of balls) {
		if (b.el.style.display === "none") {
			continue;
		}
		b.x = b.x + b.vx;
		b.y = b.y + b.vy;
		if (b.x < 0 || b.x > window.innerWidth - b.el.offsetWidth) {
			b.vx = -b.vx;
		}
		if (b.y < 0 || b.y > window.innerHeight - b.el.offsetHeight) {
			b.vy = -b.vy;
		}
		b.el.style.left = b.x + "px";
		b.el.style.top = b.y + "px";
	}
	requestAnimationFrame(moveBalls);
}

let progress = 0;
let lastTaunt = 0;
let loadingFinished = false;
let gameStarted = false;

const totalGameBalls = 5;
let spawnedGameBalls = 0;
let clickedGameBalls = 0;

function checkGameFinished() {
	if (spawnedGameBalls === totalGameBalls && clickedGameBalls === totalGameBalls) {
		gameStatus.textContent = "Wygrałeś! Kliknąłeś wszystkie kulki.";
	}
}

function spawnGameBall() {
	if (spawnedGameBalls >= totalGameBalls || spawnedGameBalls >= balls.length) {
		return;
	}

	const ball = balls[spawnedGameBalls].el;
	ball.style.display = "block";
	ball.classList.add("gameTarget");
	ball.tabIndex = 0;
	ball.setAttribute("role", "button");
	ball.setAttribute("aria-label", `Złap kulkę ${spawnedGameBalls + 1}`);

	ball.addEventListener("click", function onBallClick() {
		if (!ball.classList.contains("gameTarget")) {
			return;
		}
		ball.classList.remove("gameTarget");
		ball.style.display = "none";
		ball.removeAttribute("role");
		ball.removeAttribute("tabindex");
		clickedGameBalls += 1;
		gameStatus.textContent = `Złapane: ${clickedGameBalls}/${totalGameBalls}`;
		checkGameFinished();
	});

	spawnedGameBalls += 1;

	if (spawnedGameBalls < totalGameBalls) {
		gameStatus.textContent = `Kulki pojawiły się: ${spawnedGameBalls}/${totalGameBalls}. Następna za 5 sekund.`;
	} else {
		gameStatus.textContent = `Wszystkie kulki są już na planszy: ${clickedGameBalls}/${totalGameBalls} złapane.`;
	}
}

function startMiniGame() {
	if (gameStarted) {
		return;
	}
	gameStarted = true;

	let countdown = 5;
	gameStatus.textContent = "Pierwsza kulka pojawi się za 5 sekund.";
	const countdownTimer = setInterval(() => {
		countdown -= 1;
		if (countdown > 0) {
			gameStatus.textContent = `Pierwsza kulka pojawi się za ${countdown} sekund.`;
		}
	}, 1000);

	setTimeout(() => {
		clearInterval(countdownTimer);
		spawnGameBall();
		let spawnCount = 1;
		const spawnTimer = setInterval(() => {
			spawnGameBall();
			spawnCount += 1;
			if (spawnCount >= totalGameBalls) {
				clearInterval(spawnTimer);
			}
		}, 5000);
	}, 5000);
}

function showBlueScreen() {
	loadingFinished = true;
	blueScreen.classList.add("visible");
	blueScreen.setAttribute("aria-hidden", "false");
	for (const b of balls) {
		blueScreen.appendChild(b.el);
		b.el.style.display = "none";
	}
	startMiniGame();
}

function updateLoading() {
	if (loadingFinished) {
		return;
	}

	progress += progress < 72 ? 0.35 + Math.random() * 1.1 : 0.18 + Math.random() * 0.5;

	if (progress >= 100) {
		progress = 100;
		title.textContent = "Ładowanie zakończone!";
		loadingMessage.textContent = "To nie to.";
		fill.style.width = "100%";
		setTimeout(showBlueScreen, 700);
		return;
	}

	fill.style.width = `${progress}%`;

	const tauntIndex = Math.floor(progress / 8) % taunts.length;
	if (Date.now() - lastTaunt > 2600) {
		loadingMessage.textContent = taunts[tauntIndex];
		lastTaunt = Date.now();
	}

	setTimeout(updateLoading, 180 + Math.random() * 420);
}

moveBalls();
updateLoading();