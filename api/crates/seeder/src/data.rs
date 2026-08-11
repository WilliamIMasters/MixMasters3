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
                name: "Whiskey",
                category: "Spirit",
                children: &[
                    IngredientNode {
                        name: "Bourbon",
                        category: "Spirit",
                        children: &[IngredientNode {
                            name: "Jack Daniel's",
                            category: "Spirit",
                            children: &[],
                        }],
                    },
                    IngredientNode {
                        name: "Rye Whiskey",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Scotch",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Irish Whiskey",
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
                        name: "Dark Rum",
                        category: "Spirit",
                        children: &[],
                    },
                    IngredientNode {
                        name: "Spiced Rum",
                        category: "Spirit",
                        children: &[],
                    },
                ],
            },
            IngredientNode {
                name: "Gin",
                category: "Spirit",
                children: &[],
            },
            IngredientNode {
                name: "Vodka",
                category: "Spirit",
                children: &[],
            },
            IngredientNode {
                name: "Tequila",
                category: "Spirit",
                children: &[],
            },
            IngredientNode {
                name: "Mezcal",
                category: "Spirit",
                children: &[],
            },
            IngredientNode {
                name: "Brandy",
                category: "Spirit",
                children: &[IngredientNode {
                    name: "Cognac",
                    category: "Spirit",
                    children: &[],
                }],
            },
        ],
    },
    IngredientNode {
        name: "Liqueur",
        category: "Liqueur",
        children: &[
            IngredientNode {
                name: "Triple Sec",
                category: "Liqueur",
                children: &[],
            },
            IngredientNode {
                name: "Campari",
                category: "Liqueur",
                children: &[],
            },
            IngredientNode {
                name: "Sweet Vermouth",
                category: "Liqueur",
                children: &[],
            },
            IngredientNode {
                name: "Dry Vermouth",
                category: "Liqueur",
                children: &[],
            },
            IngredientNode {
                name: "Amaretto",
                category: "Liqueur",
                children: &[],
            },
            IngredientNode {
                name: "Coffee Liqueur",
                category: "Liqueur",
                children: &[],
            },
            IngredientNode {
                name: "Elderflower Liqueur",
                category: "Liqueur",
                children: &[],
            },
            IngredientNode {
                name: "Maraschino Liqueur",
                category: "Liqueur",
                children: &[],
            },
            IngredientNode {
                name: "Green Chartreuse",
                category: "Liqueur",
                children: &[],
            },
            IngredientNode {
                name: "Crème de Cassis",
                category: "Liqueur",
                children: &[],
            },
            IngredientNode {
                name: "Crème de Menthe",
                category: "Liqueur",
                children: &[],
            },
            IngredientNode {
                name: "Aperol",
                category: "Liqueur",
                children: &[],
            },
            IngredientNode {
                name: "Blue Curaçao",
                category: "Liqueur",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Juice",
        category: "Juice",
        children: &[
            IngredientNode {
                name: "Lime Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Lemon Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Cranberry Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Orange Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Pineapple Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Grapefruit Juice",
                category: "Juice",
                children: &[],
            },
            IngredientNode {
                name: "Tomato Juice",
                category: "Juice",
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
                name: "Grenadine",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Honey Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Orgeat",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Agave Syrup",
                category: "Syrup",
                children: &[],
            },
            IngredientNode {
                name: "Demerara Syrup",
                category: "Syrup",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Bitters",
        category: "Bitters",
        children: &[
            IngredientNode {
                name: "Angostura Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Orange Bitters",
                category: "Bitters",
                children: &[],
            },
            IngredientNode {
                name: "Peychaud's Bitters",
                category: "Bitters",
                children: &[],
            },
        ],
    },
    IngredientNode {
        name: "Mixer",
        category: "Mixer",
        children: &[
            IngredientNode {
                name: "Soda Water",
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
        ],
    },
    IngredientNode {
        name: "Garnish",
        category: "Garnish",
        children: &[
            IngredientNode {
                name: "Mint",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Lime Wheel",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Lemon Twist",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Orange Peel",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Maraschino Cherry",
                category: "Garnish",
                children: &[],
            },
            IngredientNode {
                name: "Olive",
                category: "Garnish",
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

const fn line(ingredient_name: &'static str, qty: &'static str, unit: &'static str) -> IngredientLineData {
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
        description: "A timeless whiskey cocktail, built over ice with bitters and a touch of sweetness.",
        method: "Stirred",
        glassware: "Rocks",
        ice: "Cubed",
        tags: &["classic", "whiskey"],
        ingredients: &[
            line("Bourbon", "60", "ml"),
            line("Simple Syrup", "10", "ml"),
            line("Angostura Bitters", "2", "dash"),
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
            line("Angostura Bitters", "2", "dash"),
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
            line("Lemon Juice", "22", "ml"),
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
            line("Lime Juice", "22", "ml"),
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
            line("Lime Juice", "22", "ml"),
            line("Simple Syrup", "15", "ml"),
            line("Mint", "8", "leaf"),
            line("Soda Water", "60", "ml"),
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
            line("Lime Juice", "25", "ml"),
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
