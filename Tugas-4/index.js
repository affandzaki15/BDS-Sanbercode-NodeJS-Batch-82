//  soal 1

const luas = (x, y)=> x * y
const keliling = (x, y)=> 2 * (x + y)
console.log("Luas: ", (luas(4,2)))
console.log("Keliling: ", (keliling(4,2)))

// Soal 2
// const newFunction = function literal(firstName, lastName){
//   return {
//     firstName: firstName,
//     lastName: lastName,
//     fullName: function(){
//       console.log(firstName + " " + lastName)
//     }
//   }
// }
 
// //Driver Code 
// newFunction("William", "Imoh").fullName() 


const newFunction = (firstName, lastName) =>{
  return {
    
    firstName,
    lastName,
    fullName: ()=>{
      console.log(`${firstName} ${lastName}`)
    }
  }
}

newFunction("William", "Imoh").fullName()

// soal 3
const newObject = {
  firstName: "Muhammad",
  lastName: "Iqbal Mubarok",
  address: "Jalan Ranamanyar",
  hobby: "playing football",
}

const {firstName, lastName, address, hobby} = newObject
console.log(firstName, lastName, address, hobby)

// soal 4
const west = ["Will", "Chris", "Sam", "Holly"]
const east = ["Gill", "Brian", "Noel", "Maggie"]
let combined = [...west, ...east]
console.log(combined)

// soal 5 

const planet = "earth" 
const view = "glass" 

const before = `Lorem ${view} dolor sir amet, consectetur adipiscing elit, ${planet}`
console.log(before)