'use strict'

const PACMAN = {model: '😷', dom: getPacmanDom(0)}
const EAT_FOOD_AUDIO_SRC = 'audio/eat_food.mp3'
const EAT_SUPER_FOOD_AUDIO_SRC = 'audio/eat_super_food.mp3'
const EAT_CHERRY_AUDIO_SRC = 'audio/eat_cherry.mp3'
const POWER_UP_MODE_FINISHED_AUDIO_SRC = 'audio/power_up_mode_finished.mp3'

const TIMEOUT_DELAY_IS_SUPER = 5000

var gPacman;
var gTimeoutIdSuperMode

function createPacman(board) {
    const availableLocation = getRandomAvailableLocation(board, isFoodOrEmptyLocation)

    gPacman = {
        location: availableLocation,
        isSuper: false,
        deg: 0,
        model: PACMAN.model,
        dom: PACMAN.dom,
        type: TYPES.pacmanType
    }

    board[gPacman.location.i][gPacman.location.j].content = gPacman
}

function movePacman(ev) {

    if (!gGame.isOn) return

    const nextLocation = getNextLocation(ev)

    if (!nextLocation) return

    var nextCell = gBoard[nextLocation.i][nextLocation.j]

    if (nextCell.type === WALL) return

    if (nextCell.content.type === TYPES.foodType) {
        const food = nextCell.content

        switch (food) {
            case FOOD:
                eatFood()
                break;
            case SUPER_FOOD:
                if (gPacman.isSuper) return  // When Pacman already in super mode, he cannot eat another Super Food.
                eatSuperFood()
                break;
            case CHERRY:
                eatCherry()
                break;
        }
        updateScore(food.value)
    }
    else if (nextCell.content.type === TYPES.ghostType) {

        if (gPacman.isSuper) {
            const ghost = nextCell.content

            if (ghost.currCellContent.type === TYPES.foodType) {
                const food = ghost.currCellContent

                if (food === SUPER_FOOD) return

                if (food === FOOD) updateFoodCount(-1)

                updateScore(food.value)
            }
            removeGhost(ghost)
        }
        else {
            // remove pacman from the board
            renderCell(gPacman.location, EMPTY.dom)
            gGame.isVictory = false
            gameFinished()
            return
        }
    }

    // update the model
    gBoard[gPacman.location.i][gPacman.location.j].content = EMPTY
    
    // update the DOM
    renderCell(gPacman.location, EMPTY.dom)

    // update the model
    gPacman.location = nextLocation
    gBoard[nextLocation.i][nextLocation.j].content = gPacman
    
    // update the DOM
    // update gPacman.dom according to his new deg, which was updated in getNextLocation(eventKeyboard)
    gPacman.dom = getPacmanDom(gPacman.deg)
    renderCell(gPacman.location, gPacman.dom)
}

function eatFood() {
    updateFoodCount(-1)
    playAudio(EAT_FOOD_AUDIO_SRC)
}

function eatSuperFood() {
    updateFoodCount(-1)
    gPacman.isSuper = true
    renderGhosts(gPacman.isSuper)
    gTimeoutIdSuperMode = setTimeout(endSuperPowerMode, TIMEOUT_DELAY_IS_SUPER)
    playAudio(EAT_SUPER_FOOD_AUDIO_SRC)
}

function eatCherry() {
    playAudio(EAT_CHERRY_AUDIO_SRC)
}

function endSuperPowerMode() {
    if (!gGame.isOn) return
    gPacman.isSuper = false
    reviveGhosts()
    renderGhosts()
    playAudio(POWER_UP_MODE_FINISHED_AUDIO_SRC)
}

function getNextLocation(eventKeyboard) {
    var nextLocation = {
        i: gPacman.location.i,
        j: gPacman.location.j
    }
    switch (eventKeyboard.code) {
        case 'ArrowUp':
            nextLocation.i--;
            gPacman.deg = -90;
            break;
        case 'ArrowDown':
            nextLocation.i++;
            gPacman.deg = 90;
            break;
        case 'ArrowLeft':
            nextLocation.j--;
            gPacman.deg = 180;
            break;
        case 'ArrowRight':
            nextLocation.j++;
            gPacman.deg = 0;
            break;
        default:
            return null;
    }
    return nextLocation;
}

function getPacmanDom(deg) {
    return `<img class="pacman" src="images/pacman.png" style="transform: rotate(${deg}deg)">`
}

// function rotatePacman(eventKeyboard) { 
//     gPacman.dom = `<img class="pacman ${eventKeyboard.code}" src="images/pacman.png">`
// }