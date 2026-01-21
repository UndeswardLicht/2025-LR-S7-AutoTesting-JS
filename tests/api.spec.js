import { test, expect } from '@playwright/test';
import BooksLoginPage from '../src/pageObjects/BooksLoginPage.js';
import BooksProfilePage from "../src/pageObjects/BooksProfilePage.js";

const baseURL = 'https://demoqa.com';

test.describe.serial('API Testing for DemoQA @api', () => {
    const userName = `AlexUser_${Date.now()}`;
    const password = 'Test@12383428';
    const bookIsbnA = '9781449325862';
    let bookTitleA = '';
    const bookIsbnB = '9781593277574';
    let bookTitleB = '';
    let userID = '';
    let token = '';

    test('Should successfully create a new user', async ({request}) => {
        const response = await request.post(`${baseURL}/Account/v1/User`, {
            data: {
                userName,
                password,
            },
        });
        expect(response.status()).toBe(201);
        const responseBody = await response.json();
        console.log(responseBody);
        expect(responseBody).toHaveProperty('userID');
        userID = responseBody.userID;
    });

    test('Should fail to create user with existing username', async ({request}) => {
        const response = await request.post(`${baseURL}/Account/v1/User`, {
            data: {
                userName,
                password,
            },
        });
        expect(response.status()).toBe(406);
        const responseBody = await response.json();
        console.log(responseBody);
        expect(responseBody).toHaveProperty('message', 'User exists!');
    });

    test('Should fail to create user with wrong password', async ({request}) => {
        const response = await request.post(`${baseURL}/Account/v1/User`, {
            data: {
                userName,
                password: '123',
            },
        });
        expect(response.status()).toBe(400);
        const responseBody = await response.json();
        console.log(responseBody);
        expect(responseBody).toHaveProperty('code', '1300');
        expect(responseBody).toHaveProperty('message', 'Passwords must have at least one non alphanumeric character, one digit (\'0\'-\'9\'), one uppercase (\'A\'-\'Z\'), one lowercase (\'a\'-\'z\'), one special character and Password must be eight characters or longer.');
    });

    test('Should successfully generate a token for the user', async ({request}) => {
        const response = await request.post(`${baseURL}/Account/v1/GenerateToken`, {
            data: {
                userName,
                password,
            },
        });
        expect(response.status()).toBe(200);
        const responseBody = await response.json();
        console.log(responseBody);
        expect(responseBody).toHaveProperty('token');
        expect(responseBody).toHaveProperty('status');
        expect(responseBody).toHaveProperty('expires');
        token = responseBody.token;
    });

    test('Should fail to generate a token with incorrect password', async ({request}) => {
        const response = await request.post(`${baseURL}/Account/v1/GenerateToken`, {
            data: {
                userName,
                password: 'Wrongpasw',
            },
        });
        expect(response.status()).toBe(200);
        const responseBody = await response.json();
        console.log(responseBody);
        expect(responseBody.token).toBeNull();
        expect(responseBody.expires).toBeNull();
        expect(responseBody.status).toBe('Failed');
        expect(responseBody.result).toBe('User authorization failed.');
    });

    test('Should return user authorization status', async ({request}) => {
        const response = await request.post(`${baseURL}/Account/v1/Authorized`, {
            data: {
                userName,
                password,
            },
        });
        expect(response.status()).toBe(200);
        const responseBody = await response.json();
        console.log(responseBody);
    });

    test('Should return 404 error and correct message if user not found', async ({request}) => {
        const response = await request.post(`${baseURL}/Account/v1/Authorized`, {
            data: {
                userName: 'rAnD0mU$erN@me',
                password,
            }
        });
        expect(response.status()).toBe(404);
        const responseBody = await response.json();
        console.log(responseBody);
        expect(responseBody.message).toBe('User not found!');
    })

    test('Should successfully retrieve user information', async ({request}) => {
        const response = await request.get(`${baseURL}/Account/v1/User/${userID}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        expect(response.status()).toBe(200);
        const responseBody = await response.json();
        expect(responseBody).toHaveProperty('userId', userID);
        expect(responseBody).toHaveProperty('username', userName);
        console.log(responseBody);
    });

    //TODO automate books selecting to select random books
    test('Can retrieve books details via API', async ({request}) => {
        const responseBookA = await request.get(`${baseURL}/BookStore/v1/Book?ISBN=${bookIsbnA}`, {});
        expect(responseBookA.status()).toBe(200);
        const responseBodyBookA = await responseBookA.json();
        console.log(responseBodyBookA);
        expect(responseBodyBookA).toHaveProperty('title');
        bookTitleA = responseBodyBookA.title;

        const responseBookB = await request.get(`${baseURL}/BookStore/v1/Book?ISBN=${bookIsbnB}`, {});
        expect(responseBookB.status()).toBe(200);
        const responseBodyBookB = await responseBookB.json();
        console.log(responseBodyBookB);
        expect(responseBodyBookB).toHaveProperty('title');
        bookTitleB = responseBodyBookB.title;
    });

    test('Can add books to user', async ({request}) => {
        const response = await request.post(`${baseURL}/BookStore/v1/Books`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            data: {
                userId: userID,
                collectionOfIsbns: [
                    {
                        isbn: bookIsbnA,
                    },
                    {
                        isbn: bookIsbnB,
                    },
                ],
            },
        });
        expect(response.status()).toBe(201);
        const responseBody = await response.json();
        console.log(responseBody);
    });


    test('Can get list of books added to user', async ({request}) => {
        const response = await request.get(`${baseURL}/Account/v1/User/${userID}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        expect(response.status()).toBe(200);
        const responseBody = await response.json();

        const arrayOfInitialBooks = [bookIsbnA, bookIsbnB];
        const arrayOfUserBooks = responseBody.books.map(book => book.isbn);
        const areBooksTheSame =
            arrayOfInitialBooks.length === arrayOfUserBooks.length &&
            arrayOfInitialBooks.every(v => new Set(arrayOfUserBooks).has(v));

        expect(areBooksTheSame).toBe(true);
        console.log(responseBody);
    });


    test('Can login and see the added books', async ({ page }) => {
        const loginPage = new BooksLoginPage(page);
        const profilePage = new BooksProfilePage(page);

        await loginPage.navigateTo('https://demoqa.com/login');
        await loginPage.fillLoginFields(userName, password);

        await Promise.all([
            page.waitForURL(/profile/),
            loginPage.loginToSite(),
        ]);

        await expect(profilePage.uniqueElement).toBeVisible();

        const booksAreVisible = await profilePage.areBooksPresent([
            bookTitleA,
            bookTitleB
        ]);

        expect(booksAreVisible).toBe(true);
    });

    test('Can successfully delete a book', async ({request}) => {
        //this POST request is here only because it looks like I
        // needed to get another token to perform DELETE request again, without it is somehow doesn't work
        const responseToken = await request.post(`${baseURL}/Account/v1/GenerateToken`, {
            data: {
                userName,
                password,
            },
        });
        const bodyWithJson = await responseToken.json();
        token = bodyWithJson.token;

        const response = await request.delete(`${baseURL}/BookStore/v1/Book`, {
            headers: {
                Authorization: `Bearer ${token}`
            },
            data: {
                isbn: bookIsbnA,
                userId: userID
            }
        });
        expect(response.status()).toBe(204);
    });

    test('Can see on UI that the book was deleted', async ({ page }) => {
        await page.reload();
        await expect(
            page.getByRole('link', { name: bookTitleA })
        ).toHaveCount(0);
    });

    test('Cannot delete book with invalid isbn', async ({ request}) => {
        const response = await request.delete(`${baseURL}/BookStore/v1/Book`, {
            headers: {
                Authorization: `Bearer ${token}`
            },
            data: {
                isbn: "0000000000",
                userId: userID
            }
        });
        const responseBody = await response.json();
        console.log(responseBody);
        expect(response.status()).toBe(400);
        expect(responseBody).toHaveProperty('message', `ISBN supplied is not available in User's Collection!`);
    });

    test('Cannot delete book if not in users collection', async ({ request}) => {
        const response = await request.delete(`${baseURL}/BookStore/v1/Book`, {
            headers: {
                Authorization: `Bearer ${token}`
            },
            data: {
                isbn: "9781449331818",
                userId: userID
            }
        });
        const responseBody = await response.json();
        console.log(responseBody);
        expect(response.status()).toBe(400);
        expect(responseBody).toHaveProperty('message', `ISBN supplied is not available in User's Collection!`);
    });

    test('Cannot delete the bookA again', async ({ request}) => {
        const response = await request.delete(`${baseURL}/BookStore/v1/Book`, {
            headers: {
                Authorization: `Bearer ${token}`
            },
            data: {
                isbn: bookIsbnA,
                userId: userID
            }
        });
        const responseBody = await response.json();
        console.log(responseBody);
        expect(response.status()).toBe(400);
        expect(responseBody).toHaveProperty('message', `ISBN supplied is not available in User's Collection!`);
    });
});