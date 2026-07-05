const canvas = document.getElementById("gameCanvas"),
ctx = canvas.getContext("2d");

const birdImg = new Image(),
pipeImg = new Image(),
jumpSound = new Audio("static/audio/maka.mp3"),
gameOverSound = new Audio("static/audio/gameover.mp3"),
bgMusic = new Audio("static/audio/music.mp3");

birdImg.src = "static/images/bird.png";
pipeImg.src = "static/images/rahul.webp";
bgMusic.loop = true;
bgMusic.volume = .9;

let bird = {
  x:70,y:150,width:30,height:30,
  gravity:.15,lift:-4,velocity:0
};

let pipes=[],
score=0,
gameOver=false,
frame=0,
gap=140,
gameSpeed=1.2;

function roundRect(x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.lineTo(x+w-r,y);
  ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,h+y-r);
  ctx.quadraticCurveTo(x+w,h+y,x+w-r,h+y);
  ctx.lineTo(x+r,h+y);
  ctx.quadraticCurveTo(x,h+y,x,h+y-r);
  ctx.lineTo(x,y+r);
  ctx.quadraticCurveTo(x,y,x+r,y);
  ctx.closePath();
}

function drawBird(){
  ctx.drawImage(birdImg,bird.x,bird.y,bird.width,bird.height);
}

function drawPipes(){
  pipes.forEach(p=>{
    [[0,p.height],[p.height+gap,canvas.height-p.height-gap]].forEach(([y,h])=>{
      ctx.save();
      roundRect(p.x,y,p.width,h,10);
      ctx.clip();

      let ia=pipeImg.width/pipeImg.height,
      pa=p.width/h,
      w,dh,x,dy;

      if(ia>pa){
        dh=h;
        w=dh*ia;
        x=p.x-(w-p.width)/2;
        dy=y;
      }else{
        w=p.width;
        dh=w/ia;
        x=p.x;
        dy=y-(dh-h)/2;
      }

      ctx.drawImage(pipeImg,x,dy,w,dh);
      ctx.restore();
    });
  });
}

function drawScore(){
  ctx.fillStyle="#000";
  ctx.font="20px sans-serif";
  ctx.fillText("Total Vote Chori: "+score,10,30);
}

function update(){
  if(gameOver)return;

  bird.velocity+=bird.gravity;
  bird.y+=bird.velocity;

  if(bird.y+bird.height>=canvas.height)return endGame();

  if(frame%140==0)
    pipes.push({
      x:canvas.width,
      y:0,
      width:70,
      height:Math.random()*canvas.height/2
    });

  pipes.forEach(p=>p.x-=gameSpeed);

  if(pipes[0]?.x+pipes[0].width<0){
    pipes.shift();
    score++;
  }

  pipes.forEach(p=>{
    if(
      bird.x<p.x+p.width &&
      bird.x+bird.width>p.x &&
      (bird.y<p.height || bird.y+bird.height>p.height+gap)
    ) endGame();
  });

  frame++;
}

function endGame(){
  gameOver=true;
  bgMusic.pause();
  gameOverSound.play();
  gameOver.style.display="block";
  finalScore.textContent=score;
}

function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawBird();
  drawPipes();
  drawScore();
}

function gameLoop(){
  update();
  draw();
  !gameOver&&requestAnimationFrame(gameLoop);
}

function jump(){
  if(gameOver)return;
  bird.velocity=bird.lift;
  jumpSound.currentTime=0;
  jumpSound.play();
}

document.addEventListener("keydown",jump);
canvas.addEventListener("mousedown",jump);
canvas.addEventListener("touchstart",e=>{
  e.preventDefault();
  jump();
});

restartBtn.onclick=restartGame;

function restartGame(){
  bird.y=150;
  bird.velocity=0;
  pipes=[];
  score=frame=0;
  gameOver=false;
  gameOver.style.display="none";
  bgMusic.currentTime=0;
  bgMusic.play();
  gameLoop();
}

window.onload=()=>{
  bgMusic.play();
  gameLoop();
};
