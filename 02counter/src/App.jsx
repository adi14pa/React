import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {

  const [counter,setCounter] = useState(15)//counter is varibale and setCounter is function

  //let counter = 15

  const addValue = () => {
   // counter = counter + 1
    //console.log(counter);
    setCounter((prevCounter) => prevCounter + 1)
    setCounter(counter + 1)
  }
  const removeValue = () =>{
  
    setCounter(counter - 1)
  }

  return (
    <>
      <h1>React course with aditya</h1>
      <h2>Counter value:{counter} </h2>
      <button
      onClick={removeValue}
      >Add value</button>{"  "}
      <button>remove value</button>
      <p>footer: {counter} </p>
    </>
  )
}

export default App
