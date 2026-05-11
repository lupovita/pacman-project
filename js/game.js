'use strict'

const WALL = 'wall'
const FLOOR = 'floor'

const TYPES = {foodType: 0, ghostType: 1, pacmanType: 2, emptyType: 3}

const FOOD = {model: '.', dom: '<img class="food" src="images/food.png">', value: 1, type: TYPES.foodType}
const SUPER_FOOD = {model: 'o', dom: '<img src="images/food.png">', value: 1, type: TYPES.foodType}
const CHERRY = {model: 'c', dom: '<img src="images/cherry.png">', value: 10, type: TYPES.foodType}
const EMPTY = {model: ' ', dom: '', type: TYPES.emptyType}

const GAME_OVER_MSG = 'Game Over!'
const VICTORY_MSG = 'Congratulations, You Won!'

const GAME_OVER_AUDIO_SRC = 'audio/game_over.mp3'
const VICTORY_AUDIO_SRC = 'audio/victory.mp3'

const TIME_DELAY_INTERVAL_CHERRY = 15000

var gGame
var gBoard
var gIntervalIdCherry

function init() {
    resetGame()
    hideGameFinishedModal()
    updateScore(0)

    gBoard = buildBoard()
    createPacman(gBoard)
    createGhosts(gBoard)

    renderBoard(gBoard, '.board-container')

    gIntervalIdCherry = setInterval(addCherry,TIME_DELAY_INTERVAL_CHERRY)
}

function buildBoard() {
    const SIZE = 10
    const board = []

    updateFoodCount(Math.pow(SIZE, 2) - 1) // -1 for the pacman

    for (var i = 0; i < SIZE; i++) {
        board.push([])

        for (var j = 0; j < SIZE; j++) {
            board[i][j] = {type: FLOOR, content: FOOD}

            if (i === 0 || i === SIZE - 1 ||
                j === 0 || j === SIZE - 1 ||
                (j === 3 && i > 4 && i < SIZE - 2)) {
                board[i][j] = {type: WALL, content: EMPTY}
                updateFoodCount(-1) // -1 for each wall
            }
            if (i === 1 && (j === 1 || j === SIZE - 2) ||
                i === SIZE - 2 && (j === 1 || j === SIZE - 2)) {
                board[i][j].content = SUPER_FOOD
            }
        }
    }
    return board
}

function updateScore(score) {
    gGame.score += score
    document.querySelector('h2 span').innerText = gGame.score
}

function updateFoodCount(foodCount) {
    gGame.foodCount += foodCount
    document.querySelector('h3 span').innerText = gGame.foodCount
}

function gameFinished() {
    gGame.isOn = false
    clearInterval(gIntervalIdGhosts)
    clearInterval(gIntervalIdCherry)
    clearTimeout(gTimeoutIdSuperMode)

    const msg = gGame.isVictory ? VICTORY_MSG : GAME_OVER_MSG
    showGameFinishedModal(msg)

    const audioSrc = gGame.isVictory ? VICTORY_AUDIO_SRC : GAME_OVER_AUDIO_SRC
    playAudio(audioSrc)
}

function resetGame() {
    gGame = {
        score: 0,
        isOn: true,
        isVictory: false,
        foodCount: 0
    }
}

function addCherry() {
    // Model
    const location = getRandomEmptyLocation(gBoard, isEmptyLocation)
    if (!location) return
    gBoard[location.i][location.j].content = CHERRY

    // Dom
    renderCell(location, CHERRY.dom)
}