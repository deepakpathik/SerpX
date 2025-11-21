import { useEffect, useState } from "react";
import { View, StyleSheet, Dimensions, Text, TouchableOpacity, ImageBackground } from "react-native";
import { Accelerometer } from "expo-sensors";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");
let GRID_SIZE = 20;
const FOOD_SIZE = 20;
const INITIAL_SNAKE = [{ x: 100, y: 200 }, { x: 80, y: 200 }, { x: 60, y: 200 }];

export default function App() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState(randomFood());
  const [gameOver, setGameOver] = useState(false);
  const [dx, setDx] = useState(4);
  const [dy, setDy] = useState(0);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(90);

  useEffect(() => {
    Accelerometer.setUpdateInterval(100);
    const sub = Accelerometer.addListener(({ x, y }) => {
      if (x > 0.4) { setDx(-4); setDy(0); }
      else if (x < -0.4) { setDx(4); setDy(0); }
      if (y < -0.4) { setDy(-4); setDx(0); }
      else if (y > 0.4) { setDy(4); setDx(0); }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setSnake(prev => {
        const head = { x: prev[0].x + dx, y: prev[0].y + dy };
        if (head.x >= screenWidth - 5 || head.x < 0 || head.y < 0 || head.y >= screenHeight - 5) {
          setGameOver(true);
        }
        const newSnake = [head, ...prev.slice(0, -1)];
        if (Math.abs(head.x - food.x) < 15 && Math.abs(head.y - food.y) < 15) {
          setScore(s => s + 1);
          GRID_SIZE += 1;
          setFood(randomFood());
          newSnake.push({ ...prev[prev.length - 1] });
          if ((score + 1) % 5 === 0) setSpeed(prev => Math.max(prev - 10, 40));
        }
        return newSnake;
      });
    }, speed);
    return () => clearInterval(interval);
  }, [dx, dy, food, speed]);

  const resetGame = () => {
    GRID_SIZE = 20;
    setSnake(INITIAL_SNAKE);
    setFood(randomFood());
    setDx(4);
    setDy(0);
    setGameOver(false);
    setScore(0);
    setSpeed(90);
  };

  if (gameOver) {
    return (
      <ImageBackground source={require('./assets/background.jpg')} style={styles.container}>
        <Text style={styles.gameOver}>Game Over 😭</Text>
        <Text style={styles.scoreText}>Score: {score}</Text>
        <TouchableOpacity style={styles.button} onPress={resetGame}>
          <Text>Restart</Text>
        </TouchableOpacity>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground source={require('./assets/background.jpg')} style={styles.container} blurRadius={gameOver ? 5 : 0}>
      {snake.map((seg, i) => (
        <View key={i} style={[styles.snake, { left: seg.x, top: seg.y }]} />
      ))}
      <View style={[styles.food, { left: food.x, top: food.y }]} />
      <Text style={styles.scoreText}>Score: {score}</Text>
      <Text style={styles.speedText}>Speed: {Math.floor(1000 / speed)}</Text>
    </ImageBackground>
  );
}

function randomFood() {
  return {
    x: Math.floor(Math.random() * (screenWidth - FOOD_SIZE)),
    y: Math.floor(Math.random() * (screenHeight - FOOD_SIZE)),
  };
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  snake: { position: "absolute", width: GRID_SIZE, height: GRID_SIZE, backgroundColor: "#4000ffff" },
  food: { position: "absolute", width: FOOD_SIZE, height: FOOD_SIZE, backgroundColor: "green", borderRadius: 10 },
  scoreText: { color: "orange", position: "absolute", top: 40, left: 20, fontSize: 18 },
  speedText: { color: "#ff0000ff", position: "absolute", top: 40, right: 20, fontSize: 18 },
  gameOver: { color: "grey", fontSize: 40, fontWeight: "bold", textAlign: "center", marginTop: screenHeight / 4 },
  button: { backgroundColor: "white", padding: 12, borderRadius: 8, marginTop: 20, alignSelf: "center" },
});
