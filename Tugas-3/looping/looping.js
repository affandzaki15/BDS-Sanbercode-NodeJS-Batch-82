// soal 1 looping while

var i = 2
console.log("LOOPING PERTAMA")
while(i <= 20){
    console.log(i + " - I Love coding");
    i += 2
}

var i = 20
console.log("LOOPING KEDUA")
while(i >=  2){
    console.log(i + " - I will become a mobile developer");
    i -= 2
}


// Soal 2 Looping for

for( let i = 1; i <=20; i++){
    if(i % 3 === 0 && i % 2 !== 0){
        console.log(i + " - I Love Coding ")
    } else if (i%2 === 0){
        console.log(i + " - Berkualitas ")
        
    } else {
        console.log(i + " - Santai ")

    }
}