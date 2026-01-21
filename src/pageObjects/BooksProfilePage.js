import BasePage from './BasePage.js';

export default class BooksProfilePage extends BasePage {
    constructor(page) {
        super(page);
        this.uniqueElement = page.locator('#books-wrapper');
        this.books = page.locator(`//*[contains(@id, 'see-book')]/a`);
    }

    async areBooksPresent(bookTitles) {
        if (!Array.isArray(bookTitles) || bookTitles.length === 0) {
            throw new Error('bookTitles must be a non-empty array');
        }

        // Ensure books are loaded
        await this.books.first().waitFor({state: 'visible'});

        const pageBookTitles = await this.books.allTextContents();

        return bookTitles.every(expectedTitle =>
            pageBookTitles.some(pageTitle => pageTitle.trim().includes(expectedTitle))
        );
    }
}

