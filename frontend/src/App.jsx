import { useEffect} from 'react';
import './App.css'
import axios from "axios"

function App() {

  const fecthApi = async () => {
      const response = await axios.get("/api");
      console.log(response.data.message);
  };

  useEffect(() =>{
    fecthApi();
  },[])

}

export default App
