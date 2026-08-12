pub struct IngredientNode {
    pub name: &'static str,
    pub category: &'static str,
    pub children: &'static [IngredientNode],
}

pub const INGREDIENT_TREE: &[IngredientNode] = &[
    IngredientNode {
        name: "Spirit",
        category: "Spirit",
        children: &[
            IngredientNode {
                name: "Vodka",
                category: "Spirit",
                children: &[
                    IngredientNode {
                        name: "Absolut",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Grey Goose",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Tito's Handmade Vodka",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Smirnoff",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Ketel One",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Belvedere",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Ciroc",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Stolichnaya",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Chopin",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Skyy",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Svedka",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Reyka",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Wheatley",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Deep Eddy",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Pinnacle",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Effen",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Ultimat",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Crystal Head",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Nikka Coffey Vodka",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Haku",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Finlandia",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Luksusowa",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Zubrowka",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "42 Below",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Cold River",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Prairie Organic",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Square One Organic",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Citron Vodka",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Vanilla Vodka",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Raspberry Vodka",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Orange Vodka",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Pepper Vodka",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Espresso Vodka",
                        category: "Spirit",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Gin",
                category: "Spirit",
                children: &[
                    IngredientNode {
                        name: "London Dry Gin",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Old Tom Gin",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "Hayman's Old Tom",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Ransom Old Tom",
                                category: "Spirit",
                                children: &[],
                            },
                        ],
                    },
                    IngredientNode {
                        name: "Plymouth Gin",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Navy Strength Gin",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Genever",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Sloe Gin",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Tanqueray",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Beefeater",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Bombay Sapphire",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Hendrick's",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "The Botanist",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Sipsmith",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Roku Gin",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Monkey 47",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Aviation American Gin",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Fords Gin",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Gordon's",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Gin Mare",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Nolet's",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Malfy Gin",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Whitley Neill",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "St. George Botanivore",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "St. George Terroir",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "St. George Dry Rye Gin",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Bulldog Gin",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Broker's Gin",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Boodles Gin",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Empress 1908",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "葡 Ungava Gin",
                        category: "Spirit",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Rum",
                category: "Spirit",
                children: &[
                    IngredientNode {
                        name: "White Rum",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Gold Rum",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Dark Rum",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Spiced Rum",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Overproof Rum",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Aged Rum",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Rhum Agricole",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Cachaça",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Bacardi",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Bacardi 8",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Captain Morgan",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Mount Gay",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Mount Gay XO",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Appleton Estate",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Appleton Estate Signature",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Appleton Estate 12 Year",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Plantation Rum",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Plantation OFTD",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Diplomatico Reserva",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Diplomatico Mantuano",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Ron Zacapa 23",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "El Dorado 12 Year",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "El Dorado 15 Year",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Havana Club",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Angostura 1919",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Wray & Nephew Overproof",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Smith & Cross",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Denizen Merchant's Reserve",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Doorly's XO",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Foursquare Rum",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Clairin",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Rhum J.M",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Neisson",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Ten Cane",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Malibu",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Kraken Black Spiced Rum",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Sailor Jerry",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Goslings Black Seal",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Pusser's Rum",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Avuá Cachaça",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Leblon Cachaça",
                        category: "Spirit",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Whiskey",
                category: "Spirit",
                children: &[
                    IngredientNode {
                        name: "Bourbon",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "Buffalo Trace",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Maker's Mark",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Woodford Reserve",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Wild Turkey 101",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Four Roses",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Four Roses Single Barrel",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Knob Creek",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Eagle Rare",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Blanton's",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Elijah Craig",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Old Forester",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Old Grand-Dad",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Bulleit Bourbon",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Basil Hayden's",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Jim Beam",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Booker's",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Larceny",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Weller Special Reserve",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "1792 Small Batch",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Angel's Envy",
                                category: "Spirit",
                                children: &[],
                            },
                        ],
                    },
                    IngredientNode {
                        name: "Rye Whiskey",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "Rittenhouse Rye",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Bulleit Rye",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Sazerac Rye",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Wild Turkey Rye",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Michter's Rye",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Old Overholt",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "High West Double Rye",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Templeton Rye",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Whistlepig 10 Year",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Knob Creek Rye",
                                category: "Spirit",
                                children: &[],
                            },
                        ],
                    },
                    IngredientNode {
                        name: "Scotch Whisky",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "Blended Scotch",
                                category: "Spirit",
                                children: &[
                                    IngredientNode {
                                        name: "Johnnie Walker Black Label",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Johnnie Walker Red Label",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Chivas Regal",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Dewar's",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Famous Grouse",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Cutty Sark",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                ],
                            },
                            IngredientNode {
                                name: "Single Malt Scotch",
                                category: "Spirit",
                                children: &[
                                    IngredientNode {
                                        name: "Glenlivet 12",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Glenfiddich 12",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Macallan 12",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Laphroaig 10",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Lagavulin 16",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Ardbeg 10",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Talisker 10",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Highland Park 12",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Balvenie 12 DoubleWood",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Oban 14",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                    IngredientNode {
                                        name: "Glenmorangie 10",
                                        category: "Spirit",
                                        children: &[],
                                    },
                                ],
                            },
                        ],
                    },
                    IngredientNode {
                        name: "Irish Whiskey",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "Jameson",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Bushmills",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Redbreast 12",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Powers Gold Label",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Tullamore D.E.W.",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Green Spot",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Teeling Small Batch",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Writers' Tears",
                                category: "Spirit",
                                children: &[],
                            },
                        ],
                    },
                    IngredientNode {
                        name: "Japanese Whisky",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "Suntory Toki",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Hibiki Harmony",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Nikka From The Barrel",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Yamazaki 12",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Hakushu 12",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Kakubin",
                                category: "Spirit",
                                children: &[],
                            },
                        ],
                    },
                    IngredientNode {
                        name: "Canadian Whisky",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "Crown Royal",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Canadian Club",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Forty Creek",
                                category: "Spirit",
                                children: &[],
                            },
                        ],
                    },
                    IngredientNode {
                        name: "Tennessee Whiskey",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "Jack Daniel's Old No. 7",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "George Dickel No. 12",
                                category: "Spirit",
                                children: &[],
                            },
                        ],
                    },
                    IngredientNode {
                        name: "Wheat Whiskey",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Corn Whiskey",
                        category: "Spirit",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Tequila",
                category: "Spirit",
                children: &[
                    IngredientNode {
                        name: "Blanco Tequila",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "Don Julio Blanco",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Casamigos Blanco",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Herradura Blanco",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Espolòn Blanco",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Fortaleza Blanco",
                                category: "Spirit",
                                children: &[],
                            },
                        ],
                    },
                    IngredientNode {
                        name: "Reposado Tequila",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "Patrón Reposado",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Casamigos Reposado",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Herradura Reposado",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Espolòn Reposado",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Cazadores Reposado",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Clase Azul Reposado",
                                category: "Spirit",
                                children: &[],
                            },
                        ],
                    },
                    IngredientNode {
                        name: "Añejo Tequila",
                        category: "Spirit",
                        children: &[IngredientNode {
                            name: "Patrón Añejo",
                            category: "Spirit",
                            children: &[],
                        }],
                    },
                    IngredientNode {
                        name: "Extra Añejo Tequila",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Patrón Silver",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Don Julio 1942",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "1800 Silver",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "El Tesoro",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Milagro Silver",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Olmeca Altos",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Codigo 1530",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Siete Leguas",
                        category: "Spirit",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Mezcal",
                category: "Spirit",
                children: &[
                    IngredientNode {
                        name: "Joven Mezcal",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Reposado Mezcal",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Del Maguey Vida",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Del Maguey Chichicapa",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Ilegal Mezcal Joven",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Montelobos Mezcal",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Vago Elote",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Union Mezcal",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Los Amantes Joven",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "400 Conejos",
                        category: "Spirit",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Brandy",
                category: "Spirit",
                children: &[
                    IngredientNode {
                        name: "Cognac",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "Hennessy VS",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Hennessy XO",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Rémy Martin VSOP",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Courvoisier VS",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Martell VS",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Camus VSOP",
                                category: "Spirit",
                                children: &[],
                            },
                        ],
                    },
                    IngredientNode {
                        name: "Armagnac",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Pisco",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "Pisco Portón",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "BarSol Pisco",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Capurro Pisco",
                                category: "Spirit",
                                children: &[],
                            },
                        ],
                    },
                    IngredientNode {
                        name: "Calvados",
                        category: "Spirit",
                        children: &[IngredientNode {
                            name: "Boulard Calvados",
                            category: "Spirit",
                            children: &[],
                        }],
                    },
                    IngredientNode {
                        name: "Apple Brandy",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "Laird's Applejack",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Laird's Bonded Apple Brandy",
                                category: "Spirit",
                                children: &[],
                            },
                        ],
                    },
                    IngredientNode {
                        name: "Grappa",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "American Brandy",
                        category: "Spirit",
                        children: &[
                            IngredientNode {
                                name: "E&J Brandy",
                                category: "Spirit",
                                children: &[],
                            },
                            IngredientNode {
                                name: "Christian Brothers Brandy",
                                category: "Spirit",
                                children: &[],
                            },
                        ],
                    },
                ],
            },
            IngredientNode {
                name: "Absinthe",
                category: "Spirit",
                children: &[
                    IngredientNode {
                        name: "Pernod Absinthe",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Lucid Absinthe",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "St. George Absinthe Verte",
                        category: "Spirit",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Pastis",
                category: "Spirit",
                children: &[IngredientNode {
                    name: "Ricard Pastis",
                    category: "Spirit",
                    children: &[],
                }],
            },
            IngredientNode {
                name: "Baijiu",
                category: "Spirit",
                children: &[],
            },
            IngredientNode {
                name: "Soju",
                category: "Spirit",
                children: &[],
            },
            IngredientNode {
                name: "Shochu",
                category: "Spirit",
                children: &[],
            },
            IngredientNode {
                name: "Aquavit",
                category: "Spirit",
                children: &[
                    IngredientNode {
                        name: "Linie Aquavit",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Krogstad Aquavit",
                        category: "Spirit",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Moonshine",
                category: "Spirit",
                children: &[],
            },
            IngredientNode {
                name: "Grain Alcohol (Everclear)",
                category: "Spirit",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Liqueur",
        category: "Liqueur",
        children: &[
            IngredientNode {
                name: "Orange Liqueur",
                category: "Liqueur",
                children: &[
                    IngredientNode {
                        name: "Cointreau",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Grand Marnier",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Triple Sec",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Curaçao (Orange)",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Blue Curaçao",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Combier",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Pierre Ferrand Dry Curaçao",
                        category: "Liqueur",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Amaretto",
                category: "Liqueur",
                children: &[
                    IngredientNode {
                        name: "Disaronno",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Lazzaroni Amaretto",
                        category: "Liqueur",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Coffee Liqueur",
                category: "Liqueur",
                children: &[
                    IngredientNode {
                        name: "Kahlúa",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Tia Maria",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Mr Black Cold Brew Coffee Liqueur",
                        category: "Liqueur",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Herbal Liqueur",
                category: "Liqueur",
                children: &[
                    IngredientNode {
                        name: "Chartreuse Green",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Chartreuse Yellow",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Bénédictine",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Drambuie",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Galliano",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Jägermeister",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Fernet-Branca",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Cynar",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Suze",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Green Chartreuse VEP",
                        category: "Liqueur",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Amaro",
                category: "Liqueur",
                children: &[
                    IngredientNode {
                        name: "Amaro Nonino",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Amaro Montenegro",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Averna",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Braulio",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Amaro Meletti",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Ramazzotti",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Cardamaro",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Zucca Rabarbaro",
                        category: "Liqueur",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Aperitivo",
                category: "Liqueur",
                children: &[
                    IngredientNode {
                        name: "Aperol",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Campari",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Luxardo Bitter Bianco",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Select Aperitivo",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Contratto Bitter",
                        category: "Liqueur",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Fruit Liqueur",
                category: "Liqueur",
                children: &[
                    IngredientNode {
                        name: "Chambord (Raspberry)",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Crème de Cassis",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Crème de Mûre (Blackberry)",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Peach Schnapps",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Midori (Melon)",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Crème de Banane",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Cherry Heering",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Luxardo Maraschino",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "St-Germain (Elderflower)",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Crème de Violette",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Passoã (Passion Fruit)",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Giffard Apricot",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Giffard Pamplemousse",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Crème de Cacao (White)",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Crème de Cacao (Dark)",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Crème de Menthe (White)",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Crème de Menthe (Green)",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Crème de Fraise (Strawberry)",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Crème de Pêche",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Crème de Noyaux",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Blackberry Liqueur",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Sloe Gin Liqueur",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Domaine de Canton (Ginger)",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Licor 43",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Frangelico (Hazelnut)",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Godiva Chocolate Liqueur",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Baileys Irish Cream",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "RumChata",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Advocaat",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Southern Comfort",
                        category: "Liqueur",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Malibu Coconut Rum Liqueur",
                        category: "Liqueur",
                        children: &[],
                    },
                ],
            },
        ],
    },
    IngredientNode {
        name: "Fortified Wine",
        category: "Fortified Wine",
        children: &[
            IngredientNode {
                name: "Vermouth",
                category: "Fortified Wine",
                children: &[
                    IngredientNode {
                        name: "Sweet Vermouth",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Dry Vermouth",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Blanc/Bianco Vermouth",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Carpano Antica Formula",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Cocchi Vermouth di Torino",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Dolin Rouge",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Dolin Dry",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Dolin Blanc",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Martini Rosso",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Martini Extra Dry",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Martini Bianco",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Noilly Prat Dry",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Noilly Prat Ambré",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Punt e Mes",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Cinzano Rosso",
                        category: "Fortified Wine",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Sherry",
                category: "Fortified Wine",
                children: &[
                    IngredientNode {
                        name: "Fino Sherry",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Manzanilla Sherry",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Amontillado Sherry",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Oloroso Sherry",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Pedro Ximénez Sherry",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Cream Sherry",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Lustau East India Solera",
                        category: "Fortified Wine",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Port",
                category: "Fortified Wine",
                children: &[
                    IngredientNode {
                        name: "Ruby Port",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Tawny Port",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "White Port",
                        category: "Fortified Wine",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Graham's Six Grapes",
                        category: "Fortified Wine",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Madeira",
                category: "Fortified Wine",
                children: &[],
            },
            IngredientNode {
                name: "Marsala",
                category: "Fortified Wine",
                children: &[],
            },
            IngredientNode {
                name: "Lillet Blanc",
                category: "Fortified Wine",
                children: &[],
            },
            IngredientNode {
                name: "Lillet Rouge",
                category: "Fortified Wine",
                children: &[],
            },
            IngredientNode {
                name: "Cocchi Americano",
                category: "Fortified Wine",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Bitters",
        category: "Bitters",
        children: &[
            IngredientNode {
                name: "Angostura Aromatic Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Angostura Orange Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Peychaud's Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Regans' Orange Bitters No. 6",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Bittermens Xocolatl Mole Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Bittermens Hopped Grapefruit Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Fee Brothers Old Fashion Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Fee Brothers Peach Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Fee Brothers Grapefruit Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Scrappy's Firewater Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Scrappy's Lavender Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "The Bitter Truth Aromatic Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "The Bitter Truth Celery Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Dale DeGroff's Pimento Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Bob's Abbotts Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Woodford Reserve Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Bittercube Jamaican No. 2 Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Bittermens Elemakule Tiki Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Angostura Cocoa Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Hella Cocktail Co. Aromatic Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Hella Cocktail Co. Citrus Bitters",
                category: "Bitters",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Syrup",
        category: "Syrup",
        children: &[
            IngredientNode {
                name: "Simple Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Rich Simple Syrup (2:1)",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Demerara Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Honey Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Agave Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Grenadine",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Orgeat",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Cinnamon Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Vanilla Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Ginger Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Falernum",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Maple Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Passion Fruit Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Raspberry Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Hibiscus Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Rosemary Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Lavender Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Cardamom Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Tonic Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Gomme Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Molasses",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Turbinado Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Sugar Cane Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Elderflower Cordial",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Rock Candy Syrup",
                category: "Syrup",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Sweetener",
        category: "Sweetener",
        children: &[
            IngredientNode {
                name: "Sugar (White, Granulated)",
                category: "Sweetener",
                children: &[],
            },
            IngredientNode {
                name: "Sugar (Brown)",
                category: "Sweetener",
                children: &[],
            },
            IngredientNode {
                name: "Sugar Cube",
                category: "Sweetener",
                children: &[],
            },
            IngredientNode {
                name: "Honey",
                category: "Sweetener",
                children: &[],
            },
            IngredientNode {
                name: "Agave Nectar",
                category: "Sweetener",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Juice",
        category: "Juice",
        children: &[
            IngredientNode {
                name: "Fresh Lime Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Fresh Lemon Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Fresh Orange Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Fresh Grapefruit Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Pineapple Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Cranberry Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Tomato Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Passion Fruit Puree",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Pomegranate Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Apple Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Clamato Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Guava Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Mango Puree",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Peach Puree",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Watermelon Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Coconut Water",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Coconut Cream",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Cream of Coconut (Coco Lopez)",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Blood Orange Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Verjus",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Yuzu Juice",
                category: "Juice",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Mixer",
        category: "Mixer",
        children: &[
            IngredientNode {
                name: "Soda Water (Club Soda)",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Tonic Water",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Ginger Beer",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Ginger Ale",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Cola",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Lemon-Lime Soda (Sprite)",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Diet Cola",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Bitter Lemon Soda",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Grapefruit Soda",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Root Beer",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Sparkling Water",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Coconut Milk",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Half and Half",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Heavy Cream",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Whole Milk",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Egg White",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Whole Egg",
                category: "Mixer",
                children: &[],
            },
            IngredientNode {
                name: "Egg Yolk",
                category: "Mixer",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Wine",
        category: "Wine",
        children: &[
            IngredientNode {
                name: "Champagne",
                category: "Wine",
                children: &[],
            },
            IngredientNode {
                name: "Prosecco",
                category: "Wine",
                children: &[],
            },
            IngredientNode {
                name: "Cava",
                category: "Wine",
                children: &[],
            },
            IngredientNode {
                name: "Dry Sparkling Wine",
                category: "Wine",
                children: &[],
            },
            IngredientNode {
                name: "Red Wine",
                category: "Wine",
                children: &[],
            },
            IngredientNode {
                name: "White Wine",
                category: "Wine",
                children: &[],
            },
            IngredientNode {
                name: "Rosé Wine",
                category: "Wine",
                children: &[],
            },
            IngredientNode {
                name: "Sauternes",
                category: "Wine",
                children: &[],
            },
            IngredientNode {
                name: "Riesling",
                category: "Wine",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Beer/Cider",
        category: "Beer/Cider",
        children: &[
            IngredientNode {
                name: "Lager",
                category: "Beer/Cider",
                children: &[],
            },
            IngredientNode {
                name: "IPA",
                category: "Beer/Cider",
                children: &[],
            },
            IngredientNode {
                name: "Stout (e.g. Guinness)",
                category: "Beer/Cider",
                children: &[],
            },
            IngredientNode {
                name: "Wheat Beer",
                category: "Beer/Cider",
                children: &[],
            },
            IngredientNode {
                name: "Ginger Beer (Alcoholic)",
                category: "Beer/Cider",
                children: &[],
            },
            IngredientNode {
                name: "Hard Cider",
                category: "Beer/Cider",
                children: &[],
            },
            IngredientNode {
                name: "Pilsner",
                category: "Beer/Cider",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Fruit",
        category: "Fruit",
        children: &[
            IngredientNode {
                name: "Lime",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Lemon",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Orange",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Grapefruit",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Pineapple",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Strawberry",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Raspberry",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Blackberry",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Blueberry",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Cherry (fresh)",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Maraschino Cherry",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Cocktail Onion",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Apple",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Pear",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Peach",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Watermelon",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Mango",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Passion Fruit",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Pomegranate",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Kiwi",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Grape",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Banana",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Coconut",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Star Fruit",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Fig",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Green Olive",
                category: "Fruit",
                children: &[],
            },
            IngredientNode {
                name: "Kalamata Olive",
                category: "Fruit",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Herb/Spice",
        category: "Herb/Spice",
        children: &[
            IngredientNode {
                name: "Mint",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Basil",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Rosemary",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Thyme",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Sage",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Cilantro",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Dill",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Tarragon",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Ginger (fresh)",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Cinnamon Stick",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Nutmeg",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Clove",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Star Anise",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Cardamom",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Black Peppercorn",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Sea Salt",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Kosher Salt",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Tajín",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Cayenne Pepper",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Jalapeño",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Serrano Pepper",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Habanero",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Vanilla Bean",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Lavender (dried)",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Rose Petals",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Hibiscus Flower (dried)",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Cucumber",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Celery",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Celery Salt",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Horseradish",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Worcestershire Sauce",
                category: "Herb/Spice",
                children: &[],
            },
            IngredientNode {
                name: "Hot Sauce (Tabasco)",
                category: "Herb/Spice",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Garnish",
        category: "Garnish",
        children: &[
            IngredientNode {
                name: "Orange Twist",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Lemon Twist",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Lime Wheel",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Orange Wheel",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Cocktail Umbrella",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Brandied Cherry",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Edible Flower",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Cinnamon Stick Garnish",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Grated Nutmeg Garnish",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Pineapple Wedge",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Mint Sprig",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Celery Stalk",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Salt Rim",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Sugar Rim",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Tajín Rim",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Rosemary Sprig",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Star Anise Garnish",
                category: "Garnish",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Other",
        category: "Other",
        children: &[
            IngredientNode {
                name: "Ice (Cubed)",
                category: "Other",
                children: &[],
            },
            IngredientNode {
                name: "Ice (Crushed)",
                category: "Other",
                children: &[],
            },
            IngredientNode {
                name: "Ice (Block)",
                category: "Other",
                children: &[],
            },
            IngredientNode {
                name: "Bar Spoon Water (for dilution)",
                category: "Other",
                children: &[],
            },
            IngredientNode {
                name: "Activated Charcoal",
                category: "Other",
                children: &[],
            },
            IngredientNode {
                name: "Bitters Atomizer Spray",
                category: "Other",
                children: &[],
            },
            IngredientNode {
                name: "Absinthe Rinse",
                category: "Other",
                children: &[],
            },
        ],
    },
];

pub struct IngredientLineData {
    pub ingredient_name: &'static str,
    pub qty: &'static str,
    pub unit: &'static str,
    pub notes: Option<&'static str>,
}

pub struct CocktailData {
    pub name: &'static str,
    pub description: &'static str,
    pub method: &'static str,
    pub glassware: &'static str,
    pub ice: &'static str,
    pub tags: &'static [&'static str],
    pub ingredients: &'static [IngredientLineData],
}

const fn line(
    ingredient_name: &'static str,
    qty: &'static str,
    unit: &'static str,
) -> IngredientLineData {
    IngredientLineData {
        ingredient_name,
        qty,
        unit,
        notes: None,
    }
}

pub const CLASSIC_COCKTAILS: &[CocktailData] = &[
    CocktailData {
        name: "Old Fashioned",
        description:
            "A timeless whiskey cocktail, built over ice with bitters and a touch of sweetness.",
        method: "Stirred",
        glassware: "Rocks",
        ice: "Cubed",
        tags: &["classic", "whiskey"],
        ingredients: &[
            line("Bourbon", "60", "ml"),
            line("Simple Syrup", "10", "ml"),
            line("Angostura Aromatic Bitters", "2", "dash"),
        ],
    },
    CocktailData {
        name: "Manhattan",
        description: "A rye-forward classic stirred with sweet vermouth and bitters.",
        method: "Stirred",
        glassware: "Coupe",
        ice: "None",
        tags: &["classic", "whiskey"],
        ingredients: &[
            line("Rye Whiskey", "60", "ml"),
            line("Sweet Vermouth", "30", "ml"),
            line("Angostura Aromatic Bitters", "2", "dash"),
        ],
    },
    CocktailData {
        name: "Whiskey Sour",
        description: "A balanced shaken sour of bourbon, lemon, and simple syrup.",
        method: "Shaken",
        glassware: "Rocks",
        ice: "Cubed",
        tags: &["classic", "sour"],
        ingredients: &[
            line("Bourbon", "60", "ml"),
            line("Fresh Lemon Juice", "22", "ml"),
            line("Simple Syrup", "15", "ml"),
        ],
    },
    CocktailData {
        name: "Daiquiri",
        description: "The original rum sour: rum, lime, and simple syrup, shaken and strained up.",
        method: "Shaken",
        glassware: "Coupe",
        ice: "None",
        tags: &["classic", "rum"],
        ingredients: &[
            line("White Rum", "60", "ml"),
            line("Fresh Lime Juice", "22", "ml"),
            line("Simple Syrup", "15", "ml"),
        ],
    },
    CocktailData {
        name: "Mojito",
        description: "A refreshing Cuban highball of rum, lime, mint, and soda water.",
        method: "Built",
        glassware: "Highball",
        ice: "Crushed",
        tags: &["classic", "rum", "refreshing"],
        ingredients: &[
            line("White Rum", "60", "ml"),
            line("Fresh Lime Juice", "22", "ml"),
            line("Simple Syrup", "15", "ml"),
            line("Mint", "8", "leaf"),
            line("Soda Water (Club Soda)", "60", "ml"),
        ],
    },
    CocktailData {
        name: "Margarita",
        description: "Tequila, triple sec, and lime juice, shaken over ice.",
        method: "Shaken",
        glassware: "Rocks",
        ice: "Cubed",
        tags: &["classic", "tequila"],
        ingredients: &[
            line("Tequila", "50", "ml"),
            line("Triple Sec", "25", "ml"),
            line("Fresh Lime Juice", "25", "ml"),
        ],
    },
    CocktailData {
        name: "Negroni",
        description: "Equal parts gin, Campari, and sweet vermouth -- bitter, boozy, and simple.",
        method: "Stirred",
        glassware: "Rocks",
        ice: "Cubed",
        tags: &["classic", "gin", "bitter"],
        ingredients: &[
            line("Gin", "30", "ml"),
            line("Campari", "30", "ml"),
            line("Sweet Vermouth", "30", "ml"),
        ],
    },
    CocktailData {
        name: "Martini",
        description: "Gin and dry vermouth, stirred and strained -- the archetypal cocktail.",
        method: "Stirred",
        glassware: "Coupe",
        ice: "None",
        tags: &["classic", "gin"],
        ingredients: &[line("Gin", "60", "ml"), line("Dry Vermouth", "10", "ml")],
    },
];
