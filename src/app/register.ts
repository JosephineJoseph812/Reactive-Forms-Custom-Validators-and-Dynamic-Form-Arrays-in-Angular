import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Custom password matching validator
export const passwordMatchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password');
  const confirmPassword = group.get('confirmPassword');
  
  if (!password || !confirmPassword) {
    return null;
  }
  
  // Only validate if confirmPassword has been touched or has a value
  if (confirmPassword.value && password.value !== confirmPassword.value) {
    confirmPassword.setErrors({ ...confirmPassword.errors, passwordMismatch: true });
    return { passwordMismatch: true };
  } else {
    // If they match, remove the mismatch error if it exists
    const errors = confirmPassword.errors;
    if (errors) {
      const { passwordMismatch, ...remainingErrors } = errors;
      confirmPassword.setErrors(Object.keys(remainingErrors).length ? remainingErrors : null);
    }
    return null;
  }
};

interface UserRegistrationData {
  fullName: string;
  email: string;
  mobiles: string[];
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  registerForm: FormGroup;
  submittedUser = signal<UserRegistrationData | null>(null);

  constructor(private fb: FormBuilder) {
    this.registerForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(5)]],
      email: ['', [
        Validators.required, 
        Validators.email, 
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)
      ]],
      mobiles: this.fb.array([
        this.fb.control('', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)])
      ]),
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: passwordMatchValidator });
  }

  // Getters for form validation convenience in template
  get fullName() { return this.registerForm.get('fullName'); }
  get email() { return this.registerForm.get('email'); }
  get password() { return this.registerForm.get('password'); }
  get confirmPassword() { return this.registerForm.get('confirmPassword'); }

  get mobiles(): FormArray {
    return this.registerForm.get('mobiles') as FormArray;
  }

  // Add another mobile number
  addMobile(): void {
    this.mobiles.push(
      this.fb.control('', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)])
    );
  }

  // Remove mobile number (except the primary first one)
  removeMobile(index: number): void {
    if (index > 0) {
      this.mobiles.removeAt(index);
    }
  }

  // Reset all form values and validation state
  onReset(): void {
    // Reset form
    this.registerForm.reset();
    
    // Clear and rebuild mobiles FormArray to have exactly one empty control
    while (this.mobiles.length !== 0) {
      this.mobiles.removeAt(0);
    }
    this.mobiles.push(
      this.fb.control('', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)])
    );

    // Clear alert
    this.submittedUser.set(null);
  }

  // Form submit handler
  onSubmit(): void {
    if (this.registerForm.valid) {
      const formValue = this.registerForm.value;
      
      // Save data to display in the card
      this.submittedUser.set({
        fullName: formValue.fullName,
        email: formValue.email,
        mobiles: formValue.mobiles
      });

      // Reset form but retain display data
      this.registerForm.reset();
      
      // Reset mobiles array to just one control
      while (this.mobiles.length !== 0) {
        this.mobiles.removeAt(0);
      }
      this.mobiles.push(
        this.fb.control('', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)])
      );
    } else {
      // Mark all controls as touched to trigger validation visuals
      this.registerForm.markAllAsTouched();
    }
  }
}
