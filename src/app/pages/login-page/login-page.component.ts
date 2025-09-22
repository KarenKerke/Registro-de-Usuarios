import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

import { AuthService } from '../../services/auth.service';

// Angular Material
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { FormUtils } from '../../utils/form-utils';

@Component({
  selector: 'app-login-page',
  imports: [
    ReactiveFormsModule,
    RouterModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule
  ],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css'
})
export class LoginPageComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private authService = inject(AuthService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  formUtils = FormUtils;
  hidePassword = true;
  isSubmitting = false;

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  ngOnInit() {
    this.logInit();
  }

  ngOnDestroy() {
    this.cleanup();
  }

  onSubmit() {
    if (this.isFormValid()) {
      this.processLogin();
    } else {
      this.handleInvalidForm();
    }
  }

  togglePasswordVisibility() {
    this.hidePassword = !this.hidePassword;
  }

  private logInit(): void {
    console.log('LoginPage inicializado');
  }

  private cleanup(): void {
    this.destroy$.next();
    this.destroy$.complete();
    console.log('LoginPage destruido');
  }

  private isFormValid(): boolean {
    return this.loginForm.valid;
  }

  private processLogin(): void {
    this.setSubmittingState(true);

    setTimeout(() => {
      const credentials = this.getCredentials();
      const result = this.attemptLogin(credentials);

      if (result.success) {
        this.handleSuccessfulLogin(result.message);
      } else {
        this.handleFailedLogin(result.message);
      }

      this.setSubmittingState(false);
    }, 1000);
  }

  private setSubmittingState(state: boolean): void {
    this.isSubmitting = state;
  }

  private getCredentials() {
    const { email, password } = this.loginForm.value;
    return { email: email!, password: password! };
  }

  private attemptLogin(credentials: { email: string; password: string }) {
    return this.authService.login(credentials.email, credentials.password);
  }

  private handleSuccessfulLogin(message: string): void {
    this.showSuccessMessage(message);
    this.navigateToProfile();
  }

  private handleFailedLogin(message: string): void {
    this.showErrorMessage(message);
  }

  private handleInvalidForm(): void {
    this.markFormAsTouched();
    this.showValidationError();
  }

  private markFormAsTouched(): void {
    this.loginForm.markAllAsTouched();
  }

  private showSuccessMessage(message: string): void {
    this.snackBar.open(
      `✅ ${message}`,
      'Cerrar',
      {
        duration: 2000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['success-snackbar']
      }
    );
  }

  private showErrorMessage(message: string): void {
    this.snackBar.open(
      `❌ ${message}`,
      'Cerrar',
      {
        duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      }
    );
  }

  private showValidationError(): void {
    this.snackBar.open(
      '❌ Por favor, completa todos los campos',
      'Cerrar',
      {
        duration: 3000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      }
    );
  }

  private navigateToProfile(): void {
    this.router.navigate(['/profile']);
  }

}
