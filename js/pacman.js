'use strict'

const PACMAN = {model: '😷', dom: '<img class="pacman" src="images/pacman.png">'}
const EAT_FOOD_AUDIO_SRC = 'audio/eat_food.mp3'
const EAT_SUPER_FOOD_AUDIO_SRC = 'audio/eat_super_food.mp3'
const EAT_CHERRY_AUDIO_SRC = 'audio/eat_cherry.mp3'
const EAT_GHOST_AUDIO_SRC = 'audio/eat_ghost.mp3'
const POWER_UP_MODE_FINISHED_AUDIO_SRC = 'audio/power_up_mode_finished.mp3'

const TIMEOUT_DELAY_IS_SUPER = 5000

var gPacman;
var gTimeoutIdSuperMode

function createPacman(board) {
    const location = getRandomEmptyLocation(board, isFoodOrEmptyLocation)

    gPacman = {
        location: location,
        isSuper: false,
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

    // rotate pacman according to the direction clicked
    rotatePacman(ev)

    var nextCell = gBoard[nextLocation.i][nextLocation.j]

    if (nextCell.type === WALL) return

    if (nextCell.content.type === TYPES.foodType) {
        
        updateScore(nextCell.content.value)

        switch (nextCell.content) {
            case FOOD:
                updateFoodCount(-1)
                playAudio(EAT_FOOD_AUDIO_SRC)
                break;

            case SUPER_FOOD:
                // When Pacman already in super mode, he cannot eat another Super Food.
                if (gPacman.isSuper) return 
                
                updateFoodCount(-1)
                gPacman.isSuper = true
                renderGhosts(gPacman.isSuper)
                gTimeoutIdSuperMode = setTimeout(endSuperPowerMode, TIMEOUT_DELAY_IS_SUPER)
                playAudio(EAT_SUPER_FOOD_AUDIO_SRC)
                break;

            case CHERRY:
                playAudio(EAT_CHERRY_AUDIO_SRC)
                break;
        }

        if (gGame.foodCount === 0) {
            gGame.isVictory = true
            gameFinished()
        }
    }
    else if (nextCell.content.type === TYPES.ghostType) {
        if (gPacman.isSuper) {
            const ghost = nextCell.content

            if (ghost.currCellContent.type === TYPES.foodType) {
                switch (ghost.currCellContent) {
                    case FOOD: 
                        updateScore(ghost.currCellContent.value)
                        updateFoodCount(-1)
                        break;
                    case SUPER_FOOD: return
                        break;
                    case CHERRY:
                        updateScore(ghost.currCellContent.value)
                        break;
                }
            }
            removeGhost(ghost)
            playAudio(EAT_GHOST_AUDIO_SRC)
        }
        else {
            gGame.isVictory = false
            gameFinished()
            // remove pacman from the board
            renderCell(gPacman.location, EMPTY.dom)
            return
        }
    
    }

    // update the model
    gBoard[gPacman.location.i][gPacman.location.j].content = EMPTY
    
    // update the DOM
    renderCell(gPacman.location, EMPTY.dom)

    // update the model
    gPacman.location = nextLocation
    gBoard[gPacman.location.i][gPacman.location.j].content = gPacman
    
    // update the DOM
    renderCell(gPacman.location, gPacman.dom)
}

function endSuperPowerMode() {
    if (!gGame.isOn) return
    gPacman.isSuper = false
    reviveGhosts()
    renderGhosts(gPacman.isSuper)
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
            break;
        case 'ArrowDown':
            nextLocation.i++;
            break;
        case 'ArrowLeft':
            nextLocation.j--;
            break;
        case 'ArrowRight':
            nextLocation.j++;
            break;
        default:
            return null;
    }
    return nextLocation;
}

function rotatePacman(eventKeyboard) { 
    gPacman.dom = `<img class="pacman ${eventKeyboard.code}" src="images/pacman.png">`
}