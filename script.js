const canvas = document.getElementById("canvas")
const ctx = canvas.getContext("2d")

const basketballCourt = {
  lines: [
    { start: [0, 0], end: [1, 0] },
    { start: [1, 0], end: [1, 1] },
    { start: [1, 1], end: [0, 1] },
    { start: [0, 1], end: [0, 0] },

    // center line
    { start: [0.5, 0], end: [0.5, 1] },
  ],
}

const pickleballCourt = {
  lines: [
    { start: [0, 0], end: [1, 0] },
    { start: [1, 0], end: [1, 1] },
    { start: [1, 1], end: [0, 1] },
    { start: [0, 1], end: [0, 0] },
    { start: [0.5, 0], end: [0.5, 1] }, //net
    { start: [0, 0.35], end: [1, 0.35] }, //kitchen top
    { start: [0, 0.65], end: [1, 0.65] }, //kithen bottom
  ],
}

const calibrationPoints = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 1, y: 1 },
  { x: 0, y: 1 },
]

let activeCourt = basketballCourt

function resizeCourt() {
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  drawCourt(activeCourt)
}

window.addEventListener("resize", resizeCourt)
resizeCourt()

let draggingPoint = null

canvas.addEventListener("mousedown", (e) => {
  const mouse = getMousePos(e)
  draggingPoint = calibrationPoints.find((p) => {
    const px = p.x * canvas.width
    const py = p.y * canvas.height
    return Math.hypot(px - mouse.x, py - mouse.y) < 15
  })
})

canvas.addEventListener("mousemove", (e) => {
  if (draggingPoint) {
    const mouse = getMousePos(e)
    draggingPoint.x = mouse.x / canvas.width
    draggingPoint.y = mouse.y / canvas.height
    drawCourt(activeCourt)
  }
})

canvas.addEventListener("mouseup", () => (draggingPoint = null))
canvas.addEventListener("mouseleave", () => (draggingPoint = null))

function getMousePos(evt) {
  const rect = canvas.getBoundingClientRect()
  return {
    x: evt.clientX - rect.left,
    y: evt.clientY - rect.top,
  }
}

function drawCourt(court) {
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  ctx.strokeStyle = "white"
  ctx.lineWidth = 2

  court.lines.forEach((line) => {
    const [x1, y1] = project(line.start)
    const [x2, y2] = project(line.end)

    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
  })

  if (activeCourt === basketballCourt) {
    drawBasketballFeatures()
  }

  if (activeCourt === pickleballCourt) {
    drawPickleballFeatures()
  }

  ctx.fillStyle = "red"
  calibrationPoints.forEach((p) => {
    ctx.beginPath()
    ctx.arc(p.x * canvas.width, p.y * canvas.height, 8, 0, Math.PI * 2)
    ctx.fill()
  })
}

function project([x, y]) {
  //   return [x * canvas.width, y * canvas.height]

  const [tl, tr, br, bl] = calibrationPoints

  const topX = tl.x + (tr.x - tl.x) * x
  const topY = tl.y + (tr.y - tl.y) * x
  const bottomX = bl.x + (br.x - bl.x) * x
  const bottomY = bl.y + (br.y - bl.y) * x

  const projX = topX + (bottomX - topX) * y
  const projY = topY + (bottomY - topY) * y

  return [projX * canvas.width, projY * canvas.height]
}

function drawBasketballFeatures() {
  drawCircle([0.5, 0.5], 0.1)

  //left key
  drawRect([0, 0.3], 0.2, 0.4)
  //right key
  drawRect([0.8, 0.3], 0.2, 0.4)

  //optional: 3 point arcs
  drawArc([0.1, 0.5], 0.3, -Math.PI / 2, Math.PI / 2) // left
  drawArc([0.9, 0.5], 0.3, Math.PI / 2, (3 * Math.PI) / 2) // right
}

function drawPickleballFeatures() {
  // Service boxes left
  drawRect([0, 0], 0.5, 0.35) // top-left
  drawRect([0, 0.35], 0.5, 0.35) // bottom-left

  // Service boxes right
  drawRect([0.5, 0], 0.5, 0.35) // top-right
  drawRect([0.5, 0.35], 0.5, 0.35) // bottom-right
}

function drawCircle([cx, cy], radius) {
  const [x, y] = project([cx, cy])
  const r = radius * canvas.width
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.stroke()
}

function drawRect([x, y], w, h) {
  const [x1, y1] = project([x, y])
  const [x2, y2] = project([x + w, y + h])
  ctx.beginPath()
  ctx.rect(x1, y1, x2 - x1, y2 - y1)
  ctx.stroke()
}

function drawArc([cx, cy], radius, startAngle, endAngle) {
  const [x, y] = project([cx, cy])
  const r = radius * canvas.width
  ctx.beginPath()
  ctx.arc(x, y, r, startAngle, endAngle)
  ctx.stroke()
}

// UI

document.getElementById("basketballBtn").onclick = () => {
  activeCourt = basketballCourt
  drawCourt(activeCourt)
}

document.getElementById("volleyballBtn").onclick = () => {
  activeCourt = volleyballCourt
  drawCourt(activeCourt)
}
document.getElementById("pickleballBtn").onclick = () => {
  activeCourt = pickleballCourt
  drawCourt(activeCourt)
}

drawCourt(activeCourt)
