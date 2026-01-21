### Steps to Complete the Assignment:
1. **Create a New User via API:**  
   Use the /Account/v1/User endpoint to create a new user with random name and password.  
   Save the generated username and password for further operations.
2. **Authenticate the User via API:**  
   Use the /Account/v1/GenerateToken endpoint to authenticate the user and retrieve a token.  
   Validate that the token is successfully generated and is valid.
3. **Add Books to the User's Collection via API:**  
   Use the /BookStore/v1/Books endpoint to fetch a list of available books.  
   Add at least two books to the user's collection using the /BookStore/v1/Books (POST) endpoint.  
   Validate that the books have been successfully added to the user's collection.
4. **Log in via UI and Validate the Collection:**  
   Use UI automation capabilities to log in to the application at Demo QA using the credentials created earlier.  
   Navigate to the "Profile" page and validate that the books added via API are displayed in the user's collection.
5. **Delete a Book via API:**  
   Use the /BookStore/v1/Book (DELETE) endpoint to remove one of the books from the user's collection.  
   Validate the response to ensure the book was successfully deleted.
6. **Verify the Deletion via UI:**  
   Refresh the "Profile" page on the UI and confirm that the removed book is no longer displayed in the user's collection.

### Acceptance criteria:
API Testing:
- Correct usage of API endpoints and HTTP methods.
- Validation of API responses (e.g., status codes, response data).

UI Testing:
- Successful login and navigation through the UI.
- Accurate validation of data consistency between API and UI.

Code Quality:
- Clean, readable, and well-structured code.
- Proper use of assertions and error handling.

Completion of All Steps:
- All steps of the assignment (user creation, book addition, login, validation, deletion) are implemented and tested.
- Readme file contain instructions on how to run API tests.