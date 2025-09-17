// import React, {useState} from 'react';
//
// const App = () => {
//
//     const [count, setCount] = useState(0);
//     const [input, setInput] = useState('');
//     const [visible, setVisible] = useState(true)
//     const [isloggedin, setIsloggedin] = useState(false);
//     const [enter, setEnter] = useState('')
//     const [fruits, setFruits] = useState([]);
//     const [colorChanger, setColorChanger] = useState(true)
//
//     const increase = () => {
//         setCount(prevState => prevState + 1);
//     }
//
//     const decrease = () => {
//         setCount(prevState => prevState - 1);
//     }
//
//     const reset = () => {
//         setCount(0);
//     }
//
//     const visibility = () => {
//         setVisible(prevState => !prevState);
//     }
//
//     const fruitFunc = () =>{
//         if (enter.trim() !== '') {
//             setFruits([...fruits, enter]);
//             setEnter('');
//         }
//     }
//
//     const DeleteTask = (index) =>{
//         setFruits(fruits.filter((_, i) => i !== index));
//     }
//
//     const colorChang = () =>{
//         setColorChanger(!colorChanger);
//     }
//
//     const showAlert = () => {
//         alert("Hello World!");
//     };
//
//     return (
//         <div>
//             <div className="flex flex-col items-center justify-center h-full">
//                 <h1 className="text-blue-500 p-3">{count}</h1>
//                 <div className="flex flex-col items-center justify-center h-full gap-2">
//                     <button onClick={increase} className="px-3 py-2 bg-green-300 text-white rounded-2xl " >Increase</button>
//                     <button onClick={decrease} className="px-3 py-2 bg-red-300 rounded-2xl">Decrease</button>
//                     <button onClick={reset} className="px-3 py-2 bg-yellow-300 rounded-2xl">Reset</button>
//                 </div>
//             </div>
//
//             <div>
//                 <div className="flex flex-col items-center justify-center h-full m-4">
//                     <input className="bg-blue-400 border-2 border-blue-500  px-2 py-3"
//                            type="text"
//                            value={input}
//                            placeholder="Enter whatever you want"
//                            onChange={(e) => setInput(e.target.value)}
//                     />
//                     <h2 className="text-red-500">
//                         {input}
//                     </h2>
//                 </div>
//             </div>
//
//             <div>
//                 {visible && <h1 className="text-2xl text-blue-300">Hello World</h1>}
//                 <button onClick={visibility} className="px-3 py-2 bg-blue-700 text-white rounded-2xl ">
//                     {visible? 'Hide' : 'Show'}
//                 </button>
//             </div>
//
//             <div>
//                 <h1>
//                     {isloggedin ? 'Welcome Back' : 'Please log in again'}
//                 </h1>
//
//                 <button onClick={() => setIsloggedin(!isloggedin)} className="px-3 py-2 bg-blue-700 text-white rounded-2xl ">
//                     {isloggedin ? "Log out" : "Log in"}
//                 </button>
//             </div>
//
//             <div className="flex flex-col items-center justify-center h-full">
//
//                 <div className="flex flex-row items-center justify-center h-full gap-2">
//                     <input className="bg-blue-400 border-2 border-blue-500  px-2 py-3 my-2"
//                            type="text"
//                            placeholder="Enter fruit"
//                            value={enter}
//                            onChange={(e) => setEnter(e.target.value)}
//                     />
//
//                     <button className="bg-blue-700 border-2 border-blue-700  px-2 py-3 "
//                             onClick={fruitFunc}>
//                         Add fruit
//                     </button>
//                 </div>
//
//                 <div className="flex flex-col items-center justify-center h-full gap-3">
//                     {fruits.map((fruit, index) =>
//                         <li className="list-none flex row items-center justify-center h-full gap-2 " key={index}>
//                             {fruit}
//                             <button className="bg-red-700 border-2 border-red-700 rounded-2xl px-1 py-2 text-white "
//                                     onClick={() => DeleteTask(index)}>Delate</button>
//                         </li>
//                     )}
//
//                 </div>
//             </div>
//
//             <div className="flex flex-col items-center justify-center h-full my-4">
//                 <div
//                   className={` py-6 px-6
//                     ${colorChanger? 'bg-blue-300' : 'bg-green-300'}
//                   `}
//                 >
//                 </div>
//
//                 <button
//                     onClick={colorChang}
//                     className="mt-4 px-3 py-2 text-balck rounded-2xl border-1"
//                 >
//                     {colorChanger ? "switch to green" : "switch to blue"}
//                 </button>
//             </div>
//
//             <div className="flex flex-col items-center justify-center h-full">
//                 <button
//                     onClick={showAlert}
//                     className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//                 >
//                     Alert Button
//                 </button>
//             </div>
//         </div>
//     );
// }
//
//
// export default App;


// import React, {useEffect, useState} from 'react';
// import Button from "./Components/AddNewList.jsx";
//
// const TodoList = () => {
//
//     const [input, setInput] = useState('');
//     const [newText, setNewText] = useState([]);
//     const [search, setSearch] = useState('');
//
//
//     const addTodo = () => {
//         if(input.trim() !== ''){
//             setNewText([...newText, { text: input, done: false }]);
//             setInput('');
//         }
//     }
//
//     const removeTodo = (index) => {
//         setNewText(newText.filter((_, i) => i !== index));
//     }
//
//     const doneTodo = (index) => {
//         setNewText(
//             newText.map((item, i) =>
//                 i === index ? { ...item, done: !item.done } : item
//             )
//         );
//     };
//
//
//     const searchTodo = newText.filter((item) =>
//         item.text.toLowerCase().includes(search.toLowerCase())
//     );
//
//
//     const API_BASE_URL = 'https://api.thecatapi.com/v1/images/search';
//     const API_KEY = import.meta.env.VITE_CAT_API_KEY;
//
//     const API_OPTIONS = {
//         method: 'GET',
//         headers: {
//             accept: 'application/json',
//             'x-api-key': API_KEY,
//             // an vwert Authorization: `Bearer ${API_KEY}`,
//         },
//     };
//
//     const [errorMessage, setErrorMessage] = useState('');
//     const [cats, setCats] = useState([]);
//
//     const fetchCats = async () => {
//         try {
//             const endpoint = `${API_BASE_URL}?limit=20&has_breeds=1&order=RAND`;
//
//             const response = await fetch(endpoint, API_OPTIONS);
//             if (!response.ok) throw new Error('Network response was not ok');
//
//             const data = await response.json();
//             setCats(data); // save the array of cats in state
//         } catch (err) {
//             console.error(err);
//             setErrorMessage('Something went wrong.');
//         }
//     };
//
//
//     useEffect(() => {
//         fetchCats();
//     }, [])
//
//
//
//     return (
//         <div>
//             <div className="flex flex-col items-center justify-center h-full">
//                 <h1 className="text-4xl font-semibold text-gray-900">Just Do it.</h1>
//
//                 <div>
//                     <input
//                     type="text"
//                     placeholder="Add a task...?"
//                     value={input}
//                     onChange={(e) => setInput(e.target.value)}
//                     />
//
//                     <button onClick={addTodo}>I Got This!</button>
//                 </div>
//
//                 <div>
//                     <div>
//                         {searchTodo.map((item, index) => (
//                             <div key={index}>
//                                 <h2 className={item.done ? "line-through" : "text-black"}>
//                                     {item.text}
//                                     <button onClick={() => doneTodo(index)}>✔️</button>
//                                     <button onClick={() => removeTodo(index)}>❌</button>
//                                 </h2>
//                             </div>
//                         ))}
//                     </div>
//
//                     <div className="flex flex-col items-center justify-center h-full">
//                         <input
//                             type="text"
//                             placeholder="search a task..."
//                             value={search}
//                             onChange={(e) => setSearch(e.target.value)}
//                         />
//                     </div>
//                 </div>
//             </div>
//             <div>
//                 <h1 className="text-xl font-bold">Cat Gallery 🐱</h1>
//
//                 {/* Button to fetch more cats */}
//                 <button onClick={fetchCats} className="p-2 bg-blue-500 text-white rounded">
//                     Load Cats
//                 </button>
//
//                 {/* Error message */}
//                 {errorMessage && <p className="text-red-500">{errorMessage}</p>}
//
//                 {/* Cat images */}
//                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
//                     {cats.map((cat) => (
//                         <div key={cat.id} className="rounded shadow p-2">
//                             <img
//                                 src={cat.url}
//                                 alt="Cute cat"
//                                 className="w-full h-48 object-cover rounded"
//                             />
//                             {cat.breeds?.[0]?.name && (
//                                 <p className="mt-2 text-sm font-semibold">
//                                     {cat.breeds[0].name}
//                                 </p>
//                             )}
//
//                         </div>
//                     ))}
//                 </div>
//             </div>
//         </div>
//     );
// };
//
// export default TodoList;

//
// const [randomCats, setRandomCats] = useState([]);
// const [bengalCats, setBengalCats] = useState([]);
// const [errorMessage, setErrorMessage] = useState("");
//
// // fetch random cats
// const fetchRandomCats = async () => {
//     try {
//         const endpoint = `${API_BASE_URL}?limit=10&has_breeds=1&order=RAND`;
//         const res = await fetch(endpoint, API_OPTIONS);
//         if (!res.ok) throw new Error("Random cats fetch failed");
//         const data = await res.json();
//         setRandomCats(data);
//     } catch (err) {
//         console.error(err);
//         setErrorMessage("Could not load random cats.");
//     }
// };
//
// // fetch bengal cats
// const fetchBengalCats = async () => {
//     try {
//         const endpoint = `${API_BASE_URL}?limit=10&breed_ids=beng&has_breeds=1`;
//         const res = await fetch(endpoint, API_OPTIONS);
//         if (!res.ok) throw new Error("Bengal cats fetch failed");
//         const data = await res.json();
//         setBengalCats(data);
//     } catch (err) {
//         console.error(err);
//         setErrorMessage("Could not load Bengal cats.");
//     }
// };
//
// useEffect(() => {
//     fetchRandomCats();
//     fetchBengalCats();
// }, []);
//
//
// return (
//     <div>
//         <div className="flex flex-col items-center justify-center h-full">
//             <h1 className="text-4xl font-semibold text-gray-900">Just Do it.</h1>
//
//             <div>
//                 <input
//                     type="text"
//                     placeholder="Add a task...?"
//                     value={input}
//                     onChange={(e) => setInput(e.target.value)}
//                 />
//
//                 <button onClick={addTodo}>I Got This!</button>
//             </div>
//
//             <div>
//                 <div>
//                     {searchTodo.map((item, index) => (
//                         <div key={index}>
//                             <h2 className={item.done ? "line-through" : "text-black"}>
//                                 {item.text}
//                                 <button onClick={() => doneTodo(index)}>✔️</button>
//                                 <button onClick={() => removeTodo(index)}>❌</button>
//                             </h2>
//                         </div>
//                     ))}
//                 </div>
//
//                 <div className="flex flex-col items-center justify-center h-full">
//                     <input
//                         type="text"
//                         placeholder="search a task..."
//                         value={search}
//                         onChange={(e) => setSearch(e.target.value)}
//                     />
//                 </div>
//             </div>
//         </div>
//         <div className="p-6">
//             {errorMessage && <p className="text-red-500">{errorMessage}</p>}
//
//             {/* Random cats */}
//             <h2 className="text-xl font-bold mb-4">Random Cats</h2>
//             <div className="grid grid-cols-2 gap-4 mb-8">
//                 {randomCats.map((cat) => (
//                     <div key={cat.id} className="border rounded p-2">
//                         <img
//                             src={cat.url}
//                             alt="Random cat"
//                             className="w-full h-48 object-cover rounded"
//                         />
//                         {cat.breeds?.[0] && (
//                             <p className="mt-2 text-sm font-semibold">
//                                 {cat.breeds[0].name}
//                             </p>
//                         )}
//                     </div>
//                 ))}
//             </div>
//
//             {/* Bengal cats */}
//             <h2 className="text-xl font-bold mb-4">Bengal Cats</h2>
//             <div className="grid grid-cols-2 gap-4">
//                 {bengalCats.map((cat) => (
//                     <div key={cat.id} className="border rounded p-2">
//                         <img
//                             src={cat.url}
//                             alt="Bengal cat"
//                             className="w-full h-48 object-cover rounded"
//                         />
//                         {cat.breeds?.[0] && (
//                             <p className="mt-2 text-sm font-semibold">
//                                 {cat.breeds[0].name}
//                             </p>
//                         )}
//                     </div>
//                 ))}
//             </div>
//         </div>
//
//
//         <div className="p-6">
//             <Button label="Click Me" onClick={() => alert("Hello!")} />
//             <Button label="Cancel" type="secondary" />
//             <Button label="Delete" type="danger" />
//         </div>
//     </div>
// );
// };



import React, { useState } from "react";

const MyComponent = () => {
    const API_BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
    const API_KEY = "081d9951308fd992f796f50b39a8c504";

    const [lat, setLat] = useState("");
    const [lon, setLon] = useState("");
    const [weatherData, setWeatherData] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const [showError, setShowError] = useState(false);

    const fetchWeatherData = async () => {

        if (!lat || !lon) {
            setShowError(true);
            return;
        }

        try {
            const endpoint = `${API_BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
            const response = await fetch(endpoint);
            if (!response.ok) throw new Error(response.statusText);

            const data = await response.json();
            setWeatherData(data);
            setErrorMessage(null);
            setShowError(false);

        } catch (err) {
            console.log(err);
            setErrorMessage(`Something went wrong: ${err.message}`);
        }
    };

    return (
        <div className="p-4">
            <h2 className="font-bold text-lg mb-2">Weather App</h2>

            {/* Input Fields */}
            <input
                type="text"
                placeholder="Enter latitude"
                value={lat}
                onChange={(e) => {
                    setLat(e.target.value);
                    setShowError(false); // hide error when user types
                }}
                className={`border p-2 mr-2 ${!lat && showError ? "border-red-500" : ""}`}
            />

            {!lat && showError && (
                <p className="text-red-500 text-sm mt-1">Latitude is required</p>
            )}

            <input
                type="text"
                placeholder="Enter longitude"
                value={lon}
                onChange={(e) => {
                    setLon(e.target.value);
                    setShowError(false); // hide error when user types
                }}
                className={`border p-2 mr-2 ${!lon && showError ? "border-red-500" : ""}`}
            />

            {!lon && showError && (
                <p className="text-red-500 text-sm mt-1">Longitude is required</p>
            )}

            <button
                onClick={fetchWeatherData}
                className="bg-blue-500 text-white px-4 py-2 rounded"
            >
                Get Weather
            </button>

            {/* Error */}
            {errorMessage && <p className="text-red-500 mt-2">{errorMessage}</p>}

            {/* Weather Info */}
            {weatherData && (
                <div className="mt-4">
                    <h3>Weather in {weatherData.name}</h3>
                    <p>Temperature: {weatherData.main.temp}°C</p>
                    <p>Feels like: {weatherData.main.feels_like}°C</p>
                    <p>Humidity: {weatherData.main.humidity}%</p>
                    <p>
                        Condition: {weatherData.weather[0].main} (
                        {weatherData.weather[0].description})
                    </p>
                </div>
            )}
        </div>
    );
};

export default MyComponent;