import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

interface UserLoginData {
  email: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  loginForm: FormGroup;
  loggedInUser = signal<UserLoginData | null>(null);

  constructor(private fb: FormBuilder) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  // Getters for template validations
  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }

  // Reset form values and validation state
  onReset(): void {
    this.loginForm.reset();
    this.loggedInUser.set(null);
  }

  // Form submit handler
  onSubmit(): void {
    if (this.loginForm.valid) {
      const formValue = this.loginForm.value;
      
      // Save data to show in success card
      this.loggedInUser.set({
        email: formValue.email
      });

      // Reset form
      this.loginForm.reset();
    } else {
      this.loginForm.markAllAsTouched();
    }
  }
}
