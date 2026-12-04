const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// Task 6: Register a new user
public_users.post("/register", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (username && password) {
        if (isValid(username)) {
            users.push({ "username": username, "password": password });
            return res.status(200).json({ message: "User successfully registered. Now you can login" });
        } else {
            return res.status(404).json({ message: "User already exists!" });
        }
    }
    return res.status(404).json({ message: "Unable to register user." });
});

// ---------------------------------------------------------------------
// Tasks 10-13: the four "get book" routes use Promise callbacks.
// ---------------------------------------------------------------------

// Task 1 / Task 10: Get the book list available in the shop
public_users.get('/', (req, res) => {
    new Promise((resolve) => {
        resolve(books);
    })
        .then((bookList) => res.status(200).send(JSON.stringify(bookList, null, 4)))
        .catch(() => res.status(500).json({ message: "Error retrieving books" }));
});

// Task 2 / Task 11: Get book details based on ISBN
public_users.get('/isbn/:isbn', (req, res) => {
    const isbn = req.params.isbn;
    new Promise((resolve, reject) => {
        if (books[isbn]) {
            resolve(books[isbn]);
        } else {
            reject(new Error(`Book with ISBN ${isbn} not found`));
        }
    })
        .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
        .catch((err) => res.status(404).json({ message: err.message }));
});

// Task 3 / Task 12: Get book details based on author
public_users.get('/author/:author', (req, res) => {
    const author = req.params.author;
    new Promise((resolve, reject) => {
        const result = {};
        Object.keys(books).forEach((isbn) => {
            if (books[isbn].author.toLowerCase() === author.toLowerCase()) {
                result[isbn] = books[isbn];
            }
        });
        if (Object.keys(result).length > 0) {
            resolve(result);
        } else {
            reject(new Error(`No books found by author ${author}`));
        }
    })
        .then((result) => res.status(200).send(JSON.stringify(result, null, 4)))
        .catch((err) => res.status(404).json({ message: err.message }));
});

// Task 4 / Task 13: Get all books based on title
public_users.get('/title/:title', (req, res) => {
    const title = req.params.title;
    new Promise((resolve, reject) => {
        const result = {};
        Object.keys(books).forEach((isbn) => {
            if (books[isbn].title.toLowerCase() === title.toLowerCase()) {
                result[isbn] = books[isbn];
            }
        });
        if (Object.keys(result).length > 0) {
            resolve(result);
        } else {
            reject(new Error(`No books found with title ${title}`));
        }
    })
        .then((result) => res.status(200).send(JSON.stringify(result, null, 4)))
        .catch((err) => res.status(404).json({ message: err.message }));
});

// Task 5: Get book review
public_users.get('/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;
    if (books[isbn]) {
        return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
    }
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
});

// ---------------------------------------------------------------------
// Tasks 10-13: the same four lookups done with async/await and Axios.
// These call the running server's endpoints above.
// ---------------------------------------------------------------------

// Task 10: Get all books using async/await with Axios
const getAllBooks = async () => {
    try {
        const response = await axios.get(`${BASE_URL}/`);
        return response.data;
    } catch (error) {
        throw new Error(`Error fetching books: ${error.message}`);
    }
};

// Task 11: Get book details by ISBN using async/await with Axios
const getBookByISBN = async (isbn) => {
    try {
        const response = await axios.get(`${BASE_URL}/isbn/${isbn}`);
        return response.data;
    } catch (error) {
        throw new Error(`Error fetching book with ISBN ${isbn}: ${error.message}`);
    }
};

// Task 12: Get book details by author using async/await with Axios
const getBooksByAuthor = async (author) => {
    try {
        const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
        return response.data;
    } catch (error) {
        throw new Error(`Error fetching books by ${author}: ${error.message}`);
    }
};

// Task 13: Get book details by title using async/await with Axios
const getBooksByTitle = async (title) => {
    try {
        const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
        return response.data;
    } catch (error) {
        throw new Error(`Error fetching books titled ${title}: ${error.message}`);
    }
};

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
