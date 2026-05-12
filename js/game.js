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
            
            addWall(board, {i, j}, {height: SIZE, width:SIZE})
            addSuperFood(board, {i, j}, {height: SIZE, width:SIZE})
        }
    }
    return board
}

function addWall(board, location, boardDimensions) {
    const i = location.i, j = location.j
    const boardHeight = boardDimensions.height, boardWidth = boardDimensions.width
    
    if (i === 0 || i === boardHeight - 1 ||
        j === 0 || j === boardWidth - 1 ||
        (j === 3 && i > 4 && i < boardHeight - 2)) {

        board[i][j] = {type: WALL, content: EMPTY}
        updateFoodCount(-1) // -1 for each wall
    }
}

function addSuperFood(board, location, boardDimensions) {
    const i = location.i, j = location.j
    const boardHeight = boardDimensions.height, boardWidth = boardDimensions.width
    
    if (board[i][j].type === WALL) return

    if (i === 1 && (j === 1 || j === boardWidth - 2) ||
        i === boardHeight - 2 && (j === 1 || j === boardWidth - 2)) {

        board[i][j].content = SUPER_FOOD
    }
}

function updateScore(score) {
    gGame.score += score
    document.querySelector('h2 span').innerText = gGame.score
}

function updateFoodCount(foodCount) {
    gGame.foodCount += foodCount
    document.querySelector('h3 span').innerText = gGame.foodCount
    checkVictory()
}

function checkVictory() {
    if (gGame.foodCount === 0) {
        gGame.isVictory = true
        gameFinished()
    }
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
    const availableLocation = getRandomAvailableLocation(gBoard, isEmptyLocation)
    if (!availableLocation) return
    gBoard[availableLocation.i][availableLocation.j].content = CHERRY

    // Dom
    renderCell(availableLocation, CHERRY.dom)
}