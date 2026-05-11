'use strict'

const GHOST = '&#9781;'
const GHOST_DOM_EDIBLE = getGhostDom(0)
const GHOSTS_AMOUNT = 4
const TIME_DELAY_INTERVAL_GHOST = 500

var gGhosts = []
var gRemovedGhosts = []
var gIntervalIdGhosts

function createGhost(board) {
    const location = getRandomEmptyLocation(board, isFoodOrEmptyLocation)
    const cellContent = board[location.i][location.j].content

    const ghost = {
        location: location,
        currCellContent: cellContent,
        model: GHOST,
        dom: getGhostDom(gGhosts.length + 1),
        type: TYPES.ghostType
    }

    gGhosts.push(ghost)
    board[ghost.location.i][ghost.location.j].content = ghost
}

function createGhosts(board) {
    gGhosts = []
    for(var i = 0; i < GHOSTS_AMOUNT; i++){
        createGhost(board)
    }
    gIntervalIdGhosts = setInterval(moveGhosts, TIME_DELAY_INTERVAL_GHOST)
}

function moveGhosts() {
    for (var i = 0; i < gGhosts.length; i++) {
        const ghost = gGhosts[i]
        moveGhost(ghost)
    }
}

function moveGhost(ghost) {
    const moveDirection = getMoveDirection();
    const nextLocation = {
        i: ghost.location.i + moveDirection.i,
        j: ghost.location.j + moveDirection.j
    }
    const nextCell = gBoard[nextLocation.i][nextLocation.j]
    
    if (nextCell.type === WALL) return
    if (nextCell.content.type === TYPES.ghostType) return
    if (nextCell.content.type === TYPES.pacmanType) {
        if (gPacman.isSuper) {
            removeGhost(ghost)
            playAudio(EAT_GHOST_AUDIO_SRC)
            return
        }
        else {
            gGame.isVictory = false
            gameFinished()
            // pacman is killed, removing him from board
            renderCell(nextLocation, EMPTY.dom)
            return
        }
    }

    // model
    gBoard[ghost.location.i][ghost.location.j].content = ghost.currCellContent

    // DOM
    renderCell(ghost.location, ghost.currCellContent.dom)

    // model
    ghost.location = nextLocation
    ghost.currCellContent = gBoard[ghost.location.i][ghost.location.j].content
    gBoard[ghost.location.i][ghost.location.j].content = ghost

    // DOM
    const ghostDom = gPacman.isSuper ? GHOST_DOM_EDIBLE : ghost.dom
    renderCell(ghost.location, ghostDom)
}

function removeGhost(ghost) {
    const ghostIndex = getGhostIndex(ghost)

    if (ghostIndex === -1) return

    // model
    gRemovedGhosts.push(gGhosts.splice(ghostIndex, 1)[0])
    gBoard[ghost.location.i][ghost.location.j].content = ghost.currCellContent

    // DOM
    renderCell(ghost.location, ghost.currCellContent.dom)
}

function getGhostIndex(ghost) {
    for (var i = 0; i < gGhosts.length; i++)
        if (gGhosts[i] === ghost) return i
    return -1
}

function renderGhosts(isSuperPowerMode) {
    for (const ghost of gGhosts) {
        const ghostDom = isSuperPowerMode ? GHOST_DOM_EDIBLE : ghost.dom
        renderCell(ghost.location, ghostDom)
    }
}

function reviveGhosts() {
    while (gRemovedGhosts.length > 0) {
        // model
        const ghost = gRemovedGhosts.pop()
        gGhosts.push(ghost)
        
        ghost.location = getRandomEmptyLocation(gBoard, isFoodOrEmptyLocation)
        ghost.currCellContent = gBoard[ghost.location.i][ghost.location.j].content
        gBoard[ghost.location.i][ghost.location.j].content = ghost

        // Dom
        renderCell(ghost.location, ghost.dom)
    }
}

function getMoveDirection() {
    const randNum = getRandomIntInclusive(1, 4)

    switch (randNum) {
        case 1: return { i: 0,  j: 1  }
        case 2: return { i: 1,  j: 0  }
        case 3: return { i: 0,  j: -1 }
        case 4: return { i: -1, j: 0  }
    }
}

function getGhostDom(ghostNum) {
    return `<img src="images/ghost${ghostNum}.png">`
}