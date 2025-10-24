const express = require("express");
const axios = require("axios");
const cors = require("cors");

// instância
const app = express();

// porta
const port = 5001;

// url da api do pokemon
const API_URL = "https://pokeapi.co/api/v2";

// Middleware
app.use(cors());
app.use(express.json());

// rota para buscar o pokemon pelo nome ou id
app.get("/api/pokemon/:nameOrId",async(req,res)=>{
    // desestruturação para pegar o nome ou id
    const {nameOrId}=req.params;

    // converter para minuscula, caso seja nome
    const identificarPokemon = nameOrId.toLowerCase();

    try{
        //buscar dados do pokemon
        const response = await axios.get(`${API_URL}/pokemon/${identificarPokemon}`);
        const pokemonData = response.data;

        // pegar as informações da descrição das especies do pokemon
        const especiePokemon = await axios.get(pokemonData.species.url);
        const especieData = especiePokemon.data;

        // montar o objeto com as informações do pokemon
        const cardData ={
            id: pokemonData.id,
            name: pokemonData.name,
            image: pokemonData.sprites.other['official-artwork'].front_default,
            type: pokemonData.types.map(t => t.type.name),
            abilities: pokemonData.abilities.map(a => a.ability.name),
            height: pokemonData.height / 10, // Converter de decímetros para metros
            weight: pokemonData.weight / 10, // Converter de hectogramas para quilogramas
            description: especieData.flavor_text_entries.find(
                (entry) => entry.language.name === 'en'
            )?.flavor_text.replace(/[\n\f]/g, ' ') || 'descricação não avaliada.', // flavor_text É a descrição de um Pokémon extraída da PokeAPI. Muitas vezes, essas strings contêm quebras de linha (\n) ou quebras de página
        };
        res.json(cardData);
    }
    catch(error){
        return res.status(500).json({message:"Erro ao conectar ao servidor"});
    }
})

// executando o servidor
app.listen(port,()=>{
    console.log(`Servidor rodando em http://localhost:${port}`)
})