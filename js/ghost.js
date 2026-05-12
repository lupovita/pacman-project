'use strict'

const GHOST = '&#9781;'
const GHOST_DOM_EDIBLE = getGhostDom(0)
const GHOSTS_AMOUNT = 4
const TIME_DELAY_INTERVAL_GHOST = 500
const EAT_GHOST_AUDIO_SRC = 'audio/eat_ghost.mp3'

var gGhosts = []
var gRemovedGhosts = []
var gIntervalIdGhosts

function createGhost(board) {
    const availableLocation = getRandomAvailableLocation(board, isFoodOrEmptyLocation)
    const cellContent = board[availableLocation.i][availableLocation.j].content

    const ghost = {
        location: availableLocation,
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

        if (gPacman.isSuper) return // ghosts won't get eaten by pacman willingly

        // pacman is killed, removing him from board
        renderCell(nextLocation, EMPTY.dom)
        gGame.isVictory = false
        gameFinished()
        return
    }

    // model
    gBoard[ghost.location.i][ghost.location.j].content = ghost.currCellContent

    // DOM
    renderCell(ghost.location, ghost.currCellContent.dom)

    // model
    ghost.location = nextLocation
    ghost.currCellContent = nextCell.content
    gBoard[nextLocation.i][nextLocation.j].content = ghost

    // DOM
    const ghostDom = gPacman.isSuper ? GHOST_DOM_EDIBLE : ghost.dom
    renderCell(ghost.location, ghostDom)
}

function removeGhost(ghost) {
    const ghostIndex = getGhostIndex(ghost)

    if (ghostIndex === -1) return
    gRemovedGhosts.push(gGhosts.splice(ghostIndex, 1)[0])
    playAudio(EAT_GHOST_AUDIO_SRC)

    // No need to change gBoard cellContent because pacman will move over that cell.
    // Also no need to render the cell because pacman will render over that cell when he moves.
    // if the ghost would run into pacman on super mode, then it is needed.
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
        ghost.location = getRandomAvailableLocation(gBoard, isFoodOrEmptyLocation)
        ghost.currCellContent = gBoard[ghost.location.i][ghost.location.j].content
        gGhosts.push(ghost)
        gBoard[ghost.location.i][ghost.location.j].content = ghost
        // renderGhosts() is called after this function, to loop over all ghosts and not only revived ones.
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