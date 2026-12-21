const RADIO_GROUP = 41
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

// Stany gry
const STATE_MENU = 0
const STATE_PLAY = 1
const STATE_OVER = 2
const STATE_NICK = 3
const STATE_SEND = 4
const STATE_WAIT = 5

let state = STATE_MENU
let playerX = 2
let score = 0
let tickMs = 550
let lastTick = 0
let spawnFlag = true
let obsX: number[] = []
let obsY: number[] = []

let nickIdx: number[] = [0, 0, 0]
let nickPos = 0

let topNicks: string[] = ["---", "---", "---"]
let topScores: number[] = [0, 0, 0]
let lastTop3 = "---"
let waitStart = 0
let gotTop3 = false

radio.setGroup(RADIO_GROUP)
radio.setTransmitPower(7)
drawMenu()

function drawMenu() {
    basic.showIcon(IconNames.Heart)
}

function startGame() {
    playerX = 2
    score = 0
    tickMs = 550
    spawnFlag = true
    obsX = []
    obsY = []
    lastTick = input.runningTime()
    state = STATE_PLAY
    drawGame()
}

function drawGame() {
    basic.clearScreen()
    for (let i = 0; i < obsX.length; i++) {
        led.plotBrightness(obsX[i], obsY[i], 90)
    }
    led.plotBrightness(playerX, 4, 255)
}

function checkPlayerCollision(): boolean {
    for (let i = 0; i < obsX.length; i++) {
        if (obsY[i] == 4 && obsX[i] == playerX) {
            return true
        }
    }
    return false
}

function endGame() {
    state = STATE_OVER
}

function spawnWave() {
    let x1 = randint(0, 4)
    obsX.push(x1)
    obsY.push(0)
    if (score >= 8) {
        let x2 = (x1 + randint(1, 4)) % 5
        obsX.push(x2)
        obsY.push(0)
    }
}

function stepGame() {
    let nextX: number[] = []
    let nextY: number[] = []
    let hit = false
    let dodged = 0

    for (let i = 0; i < obsX.length; i++) {
        let ny = obsY[i] + 1
        if (ny == 4 && obsX[i] == playerX) {
            hit = true
        } else if (ny > 4) {
            dodged += 1
        } else {
            nextX.push(obsX[i])
            nextY.push(ny)
        }
    }

    if (hit) {
        endGame()
        return
    }

    score += dodged
    obsX = nextX
    obsY = nextY

    let newTick = 550 - Math.floor(score / 3) * 35
    if (newTick < 200) {
        newTick = 200
    }
    tickMs = newTick

    if (spawnFlag) {
        spawnWave()
    }
    spawnFlag = !spawnFlag

    drawGame()
}

function showNickChar() {
    basic.showString(ALPHABET.substr(nickIdx[nickPos], 1))
}

function updateLocalTop3(nick: string, newScore: number) {
    let inserted = false
    let newNicks: string[] = []
    let newScores: number[] = []

    for (let i = 0; i < 3; i++) {
        if (!inserted && (topNicks[i] == "---" || newScore > topScores[i])) {
            newNicks.push(nick)
            newScores.push(newScore)
            inserted = true
        }
        if (newNicks.length < 3) {
            newNicks.push(topNicks[i])
            newScores.push(topScores[i])
        }
    }

    topNicks = newNicks
    topScores = newScores

    let text = ""
    for (let i = 0; i < 3; i++) {
        if (topNicks[i] != "---") {
            if (text.length > 0) {
                text = text + " "
            }
            text = text + ("" + (i + 1)) + "." + topNicks[i] + ":" + ("" + topScores[i])
        }
    }

    if (text.length > 0) {
        lastTop3 = text
    }
}

function sendScore() {
    state = STATE_SEND
    let nick = ALPHABET.substr(nickIdx[0], 1) + ALPHABET.substr(nickIdx[1], 1) + ALPHABET.substr(nickIdx[2], 1)

    updateLocalTop3(nick, score)
    gotTop3 = false
    radio.sendValue(nick, score)

    basic.showIcon(IconNames.Yes)
    basic.pause(300)
    basic.showString(nick)

    waitStart = input.runningTime()
    state = STATE_WAIT
}

input.onButtonPressed(Button.A, function () {
    if (state == STATE_MENU) {
        startGame()
    } else if (state == STATE_PLAY) {
        if (playerX > 0) {
            playerX -= 1
        }
        if (checkPlayerCollision()) {
            endGame()
        } else {
            drawGame()
        }
    } else if (state == STATE_NICK) {
        nickIdx[nickPos] = (nickIdx[nickPos] + ALPHABET.length - 1) % ALPHABET.length
        showNickChar()
    }
})

input.onButtonPressed(Button.B, function () {
    if (state == STATE_MENU) {
        state = STATE_SEND
        basic.showString(lastTop3)
        state = STATE_MENU
        drawMenu()
    } else if (state == STATE_PLAY) {
        if (playerX < 4) {
            playerX += 1
        }
        if (checkPlayerCollision()) {
            endGame()
        } else {
            drawGame()
        }
    } else if (state == STATE_NICK) {
        nickIdx[nickPos] = (nickIdx[nickPos] + 1) % ALPHABET.length
        showNickChar()
    }
})

input.onButtonPressed(Button.AB, function () {
    if (state == STATE_NICK) {
        nickPos += 1
        if (nickPos >= 3) {
            sendScore()
        } else {
            showNickChar()
        }
    }
})

// Odbiór Top 3 przez radio (nadpisuje lokalny ranking)
radio.onReceivedString(function (receivedString) {
    lastTop3 = receivedString
    gotTop3 = true
})

basic.forever(function () {
    if (state == STATE_PLAY) {
        let now = input.runningTime()
        if (now - lastTick >= tickMs) {
            lastTick = now
            stepGame()
        }
    } else if (state == STATE_OVER) {
        basic.showIcon(IconNames.No)
        basic.pause(400)
        basic.showNumber(score)
        basic.pause(300)
        nickIdx = [0, 0, 0]
        nickPos = 0
        state = STATE_NICK
        showNickChar()
    } else if (state == STATE_WAIT) {
        if (gotTop3) {
            gotTop3 = false
            basic.showString(lastTop3)
            state = STATE_MENU
            drawMenu()
        } else if (input.runningTime() - waitStart > 2500) {
            basic.showString(lastTop3)
            state = STATE_MENU
            drawMenu()
        }
    }
    basic.pause(20)
})
