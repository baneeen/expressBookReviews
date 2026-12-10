const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const axios = require('axios');
const public_users = express.Router();


public_users.post("/register", (req,res) => {
    const username = req.body.username;
    const password = req.body.password;

    // Check if both username and password are provided
    if (username && password) {
        // Check if the user does not already exist
        if (!isValid(username)) {
            // Add the new user to the users array
            users.push({"username": username, "password": password});
            return res.status(200).json({message: "User successfully registered. Now you can login"});
        } else {
            return res.status(404).json({message: "User already exists!"});
        }
    }
    // Return error if username or password is missing
    return res.status(404).json({message: "Unable to register user."});
});

// Helper function returning a Promise
const getBooksAsync = () => {
    return new Promise((resolve, reject) => {
        if (books) {
            resolve(books);
        } else {
            reject(new Error("Books data not found"));
        }
    });
};
// Get the book list available in the shop using async/await
public_users.get('/', async function (req, res) {
    try {
        const bookList = await getBooksAsync();
        return res.status(200).send(JSON.stringify(bookList, null, 4));
    } catch (error) {
        return res.status(500).json({ message: "Error retrieving books", error: error.message });
    }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', async function (req, res) {
    const isbn = req.params.isbn;

    try {
        // Fetch all books from the root endpoint using Axios
        const response = await axios.get('http://localhost:5000/');
        const allBooks = response.data;

        if (isbn in allBooks) {
            return res.status(200).json(allBooks[isbn]);
        } else {
            return res.status(404).json({ message: "Your ISBN is not found" });
        }
    } catch (error) {
        return res.status(500).json({ message: "Error retrieving book details", error: error.message });
    }
    
});
  
// Get book details based on author
public_users.get('/author/:author', async function (req, res) {
    const author = req.params.author;

    try {
        // Fetch all books from the root endpoint using Axios
        const response = await axios.get('http://localhost:5000/');
        const allBooks = response.data;

        // Convert the books object values into an array and filter by author
        const filtered_books = Object.values(allBooks).filter((book) => book.author === author);

        if (filtered_books.length === 0) {
            return res.status(404).json({ message: "There are no books for your author." });
        } else {
            return res.status(200).json(filtered_books);
        }
    } catch (error) {
        return res.status(500).json({ message: "Error retrieving books by author", error: error.message });
    }
});

// Get all books based on title
public_users.get('/title/:title', async function (req, res) {
    // Extract the title parameter from the request URL
    const title = req.params.title;

    // Check if title is missing or only contains spaces
    if (!title || title.trim() === "") {
        return res.status(400).json({ message: "Title parameter is empty. Please provide a book title." });
    }

    try {
        // Fetch all books asynchronously from the root endpoint using Axios
        const response = await axios.get('http://localhost:5000/');
        const allBooks = response.data;

        // Filter the books object values to find books whose title matches
        let filtered_books = Object.values(allBooks).filter((book) => book.title === title);

        // Send the filtered_books array as the response to the client
        if (filtered_books.length === 0) {
            return res.status(404).json({ message: "There are not books for your title." });
        } else {
            return res.status(200).json(filtered_books);
        }
    } catch (error) {
        return res.status(500).json({ message: "Error retrieving books by title", error: error.message });
    }
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
   // Retrieve the isbn parameter from the request URL and send the corresponding book's details
   const isbn = req.params.isbn;
   const isAvailable = (isbn in books);
   if (isAvailable)
   {
    const reviews = books[isbn].reviews;
    if (Object.keys(reviews).length > 0) {
        return res.status(200).json(reviews);
   } else {
        res.status(404).json({"message":"No reviews found for this book."} )
    }
       
   }
   else {
       res.status(404).json({"message":"Your ISBN is not found"});
   }
  
});

module.exports.general = public_users;
