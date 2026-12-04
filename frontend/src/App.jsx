import { useEffect, useState } from 'react';
import './App.css'
import axios from "axios"

function App() {
  // const [marques, setMarque] = useState([])
  // const [test, setTest] = useState([]);

  const fecthApi = async () => {
      const response = await axios.get("http://localhost:5173/api");
      console.log(response.data.message);
  };

  // const fecthApi2 = async () => {
  //     const response = await axios.get("http://localhost:5173/api/card");
  //     setMarque(response.data.marque);
  //     console.log(response.data.marque);
  // };

  // const fetchApi3 = async () => {
  //   const response = await axios.get("http://localhost:5173/api/test");
  //   setTest(response.data.testMulti);
  //   console.log(response.data.testMulti);
  // };

  useEffect(() =>{
    fecthApi();
    // fecthApi2();
    // fetchApi3();
  },[])

// return (
//   <div className="flex min-h-screen items-center justify-center">
//     <div className="flex flex-col items-center gap-4">

//       {/* {marques.map((marques, index) => (
//         <div key={index}>
//           <p>{marques}</p>
//         </div>
//       ))}

//       {test.map((multi, index) => (
//         <div key={index}>
//           <p>{multi.source}</p>
//           <p>{multi.personne}</p>
//           <p>{multi.montant} €</p>
//         </div>
//       ))} */}

//     </div>
//   </div>
// );
}

export default App
