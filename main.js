// Select Elements
const quizApp = document.querySelector(".quiz-app");
const countSpan = document.querySelector(".quiz-info .count span");
const bullets = document.querySelector(".bullets");
const BulletsContainer = document.querySelector(".bullets .spans");
const quizArea = document.querySelector(".quiz-area");
const answersArea = document.querySelector(".answers-area");
const submitBtn = document.querySelector(".submit-button");
const countdownContainer = document.querySelector(".countdown");

// Set Options
let currentIndex = 0;
let rightAnswers = 0;
let countdownInterval;
let timer = 5;

getQuestions();

async function getQuestions() {
  try {
    const response = await fetch("/Quiz-App/html_questions.json");
    // const response = await fetch("https://eslamradwan1.github.io/Quiz-App/html_questions.json");
    const questions = await response.json();
    const questionsCount = questions.length;

    // Create Bullets + Set Questions Count
    CreateBullets(questionsCount);

    // Add Question Data
    addQuestionData(questions[currentIndex], questionsCount);

    // Click On Submit
    submitBtn.addEventListener("click", () => {
      // Get Right Answer
      const rightAnswer = questions[currentIndex].right_answer;

      // Increase Index
      currentIndex++;

      // Check The Answer
      checkAnswer(rightAnswer);

      // Get Next Question
      quizArea.innerHTML = "";
      answersArea.innerHTML = "";
      addQuestionData(questions[currentIndex], questionsCount);

      // Show Results
      showResults(questionsCount);
    });
  } catch (error) {
    console.log(error);
  }
}

function CreateBullets(numOfQuestions) {
  countSpan.innerHTML = numOfQuestions;

  // Create Spans
  for (let i = 0; i < numOfQuestions; i++) {
    const theBullet = document.createElement("span");
    BulletsContainer.appendChild(theBullet);
  }
}
function addQuestionData(questionObj, questionsCount) {
  if (currentIndex < questionsCount) {
    const questionTitle = document.createElement("h2");
    const questionText = document.createTextNode(questionObj["title"]);
    questionTitle.appendChild(questionText);
    quizArea.appendChild(questionTitle);

    // Create The Answers
    for (let i = 1; i <= 4; i++) {
      const mainDiv = document.createElement("div");
      mainDiv.classList.add("answer");

      const radioInput = document.createElement("input");
      radioInput.type = "radio";
      radioInput.id = `answer_${i}`;
      radioInput.name = "questions";
      radioInput.dataset.answer = questionObj[`answer_${i}`];

      const theLabel = document.createElement("label");
      theLabel.htmlFor = `answer_${i}`;

      const theLabelText = document.createTextNode(questionObj[`answer_${i}`]);

      theLabel.appendChild(theLabelText);

      mainDiv.append(radioInput, theLabel);

      answersArea.appendChild(mainDiv);
    }
    BulletsContainer.childNodes[currentIndex].classList.add("on");

    // Start CountDown
    clearInterval(countdownInterval);
    countdown(timer);
  }
}

function checkAnswer(rightAns) {
  const answers = document.getElementsByName("questions");
  let theChoosenAnswer;

  answers.forEach((answer) => {
    if (answer.checked) {
      theChoosenAnswer = answer.dataset.answer;
    }
  });

  if (theChoosenAnswer === rightAns) rightAnswers++;
}

function showResults(questionsCount) {
  if (currentIndex === questionsCount) {
    quizArea.remove();
    answersArea.remove();
    submitBtn.remove();
    bullets.remove();

    const resultCard = document.createElement("div");
    resultCard.className = "results";

    const icon = document.createElement("i");
    icon.classList.add("fa-solid", "fa-trophy-star");

    const h3 = document.createElement("h3");

    const scoreDiv = document.createElement("div");
    scoreDiv.className = "score";

    const percentage = document.createElement("div");
    percentage.className = "percent";

    const degree = document.createElement("div");
    degree.className = "degree";

    const playAgainBtn = document.createElement("button");
    playAgainBtn.id = "try-again";

    const btnIcon = document.createElement("i");
    btnIcon.classList.add("fa-regular", "fa-arrow-rotate-right");

    scoreDiv.append(percentage, degree);
    playAgainBtn.append(btnIcon, "Play Again");

    if (rightAnswers === questionsCount) {
      h3.innerHTML = "Perfect Score!";
      resultCard.classList.add("perfect");
    } else if (rightAnswers >= questionsCount / 2) {
      h3.innerHTML = "Good Score!";
      resultCard.classList.add("good");
    } else if (rightAnswers < questionsCount / 2) {
      h3.innerHTML = "Bad Score";
      resultCard.classList.add("bad");
    }
    percentage.innerHTML = `${(rightAnswers / questionsCount) * 100}%`;
    degree.innerHTML = `${rightAnswers}/${questionsCount}`;

    resultCard.append(icon, h3, scoreDiv, playAgainBtn);

    quizApp.appendChild(resultCard);
  }
}

function countdown(durationInSeconds) {
  let minutes, seconds;
  countdownInterval = setInterval(function () {
    minutes = parseInt(durationInSeconds / 60);
    seconds = parseInt(durationInSeconds % 60);

    minutes = minutes < 10 ? `0${minutes}` : minutes;
    seconds = seconds < 10 ? `0${seconds}` : seconds;

    countdownContainer.innerHTML = `${minutes}:${seconds}`;

    if (--durationInSeconds < 0) {
      clearInterval(countdownInterval);
      submitBtn.click();
    }
  }, 1000);
}

document.addEventListener("click", (event) => {
  if (event.target.className === "answer") {
    // event.target.classList.add("selected");
    Array.from(event.target.parentElement.children).forEach((answer) => {
      answer.classList.remove("selected");
    });
    event.target.classList.add("selected");
    event.target.children[0].checked = true;
  }
  if (event.target.tagName === "LABEL") {
    Array.from(event.target.parentElement.parentElement.children).forEach(
      (answer) => {
        answer.classList.remove("selected");
      },
    );
    event.target.parentElement.classList.add("selected");
    event.target.previousSibling.checked = true;
  }
  if (event.target.id === "try-again") {
    window.location.reload();
  }
});
