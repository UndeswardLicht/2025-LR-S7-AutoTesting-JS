import { BasePage } from './index.js';

export default class BooksLoginPage extends BasePage {
    constructor(page) {
        super(page);
        this.uniqueElement = page.locator('#userForm')
        this.userName = page.locator('#userName');
        this.password = page.locator('#password');
        this.loginButton = page.locator('#login');
    }

    async fillLoginFields(name, password) {
        await this.userName.fill(name);
        await this.password.fill(password);
    }

    async loginToSite() {
        await this.loginButton.click();
    }
}
