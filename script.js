let polygonKey = "c45JVMDxTQgiOpLkMAuoIvmZYzkYvmL8";
let myChart;






function setupAudio() {
    if (annyang) {
        let commands = {
            "hello": function() {
                alert("Hello World");
            },

            "change the color to *color": function(color) {
                document.body.style.backgroundColor = color;
            },

            "navigate to *page": function(page) {
                page = page.toLowerCase();

                if (page === "home") {
                    window.location.href = "main.html";
                }

                if (page === "stocks") {
                    window.location.href = "stocks.html";
                }

                if (page === "dogs") {
                    window.location.href = "dogs.html";
                }
            },

            "lookup *stock": function(stock) {
                document.getElementById("stockInput").value = stock.toUpperCase();
                document.getElementById("daySelect").value = "30";
                getStock();
            }
        };

        annyang.addCommands(commands);
    }
}





function turnOnAudio() {
    if (annyang) {
        annyang.start();
        alert("Audio is on");
    }
}




function turnOffAudio() {
    if (annyang) {
        annyang.abort();
        alert("Audio is off");
    }
}




function getQuote() {
    let box = document.getElementById("quoteBox");

    if (box) {
        fetch("https://dummyjson.com/quotes/random")
            .then(function(response) {
                return response.json();
            })
            .then(function(data) {
                box.innerHTML = '"' + data.quote + '"<br><br>-' + data.author;
            })
            .catch(function() {
                box.innerHTML = "If the stock isnt going up..... at least the dogs are still cute!!";
            });
    }
}



function getStock() {
    let stock = document.getElementById("stockInput").value.toUpperCase();
    let days = document.getElementById("daySelect").value;

    if (stock === "") {
        alert("Type a stock ticker first.");
        return;
    }

    let endDate = new Date();
    let startDate = new Date();

    startDate.setDate(endDate.getDate() - days);

    let end = endDate.toISOString().split("T")[0];
    let start = startDate.toISOString().split("T")[0];

    let url = "https://api.polygon.io/v2/aggs/ticker/" + stock + "/range/1/day/" + start + "/" + end + "?adjusted=true&sort=asc&apiKey=" + polygonKey;

fetch(url)
    .then(function(response) {
        return response.json();
    })
    .then(function(data) {

        if (!data.results) {
            alert("No data found for that stock.");
            return;
        }

        let dates = [];
        let prices = [];

        for (let i = 0; i < data.results.length; i++) {
            let normalDate = new Date(data.results[i].t);
            dates.push(normalDate.toLocaleDateString());
            prices.push(data.results[i].c);
        }

        makeChart(dates, prices, stock);
    })
.catch(function() {
    alert("Stock did not load. Check the ticker or API key.");
});
}




function makeChart(dates, prices, stock) {
    let ctx = document.getElementById("stockChart");

    if (myChart) {
        myChart.destroy();
    }

    myChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: dates,
            datasets: [{
                label: stock + " Closing Price",
                data: prices,
                borderWidth: 2
            }]
        }
    });
}





function getRedditStocks() {
    let table = document.getElementById("stockTable");

    if (table) {
        fetch("https://apewisdom.io/api/v1.0/filter/all-stocks/page/1")
            .then(function(response) {
                return response.json();
            })
            .then(function(data) {
                table.innerHTML = "";

                for (let i = 0; i < 5; i++) {
                    let item = data.results[i];

                    let icon = "🐻";

                    if (item.upvotes > 1) {
                        icon = "🐂";
                    }

                    let row = `
                        <tr>
                            <td><a href="https://finance.yahoo.com/quote/${item.ticker}" target="_blank">${item.ticker}</a></td>
                            <td>${item.mentions}</td>
                            <td>${item.sentiment}</td>
                            <td>${icon}</td>
                        </tr>
                    `;

                    table.innerHTML += row;
                }
            });
    }
}










let allBreeds = [];
function getDogPhotos() {
    let slides = document.getElementById("dogSlides");

    if (slides) {
        fetch("https://dog.ceo/api/breeds/image/random/10")
            .then(function(res) {
                return res.json();
            })
            .then(function(data) {
                slides.innerHTML = "";

                for (let i = 0; i < data.message.length; i++) {
                    let div = document.createElement("div");
                    div.setAttribute("class", "swiper-slide");

                    let img = document.createElement("img");
                    img.setAttribute("src", data.message[i]);

                    div.appendChild(img);
                    slides.appendChild(div);
                }

                new Swiper(".swiper", {
                    loop: true,
                    navigation: {
                        nextEl: ".swiper-button-next",
                        prevEl: ".swiper-button-prev"
                    }
                });
            });
    }
}







function getDogBreeds() {
    let box = document.getElementById("breedButtons");

    if (box) {
        fetch("https://api.thedogapi.com/v1/breeds")
            .then(function(res) {
                return res.json();
            })
            .then(function(data) {
                allBreeds = data;

                for (let i = 0; i < data.length; i++) {
                    let btn = document.createElement("button");
                    btn.innerHTML = data[i].name;
                    btn.className = "breed-button";

                    btn.onclick = function() {
                        showBreedInfo(data[i].name.toLowerCase());
                    };

                    box.appendChild(btn);
                }
            });
    }
}





function showBreedInfo(name) {
    let info = document.getElementById("breedInfo");

    if (info) {
        for (let i = 0; i < allBreeds.length; i++) {
            if (allBreeds[i].name.toLowerCase() === name) {

                info.style.display = "block";

                info.innerHTML = `
                    <h2>${allBreeds[i].name}</h2>
                    <p><b>Info:</b> ${allBreeds[i].temperament}</p>
                    <p><b>Min Life:</b> ${allBreeds[i].life_span.split(" - ")[0]}</p>
                    <p><b>Max Life:</b> ${allBreeds[i].life_span.split(" - ")[1]}</p>
                `;

                return;
            }
        }
    }
}


setupAudio();
getQuote();
getRedditStocks();
getDogPhotos();
getDogBreeds();