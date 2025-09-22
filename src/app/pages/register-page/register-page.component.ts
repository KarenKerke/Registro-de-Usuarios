import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';


import { AuthService } from '../../services/auth.service';
import { PasswordStrengthDirective } from '../../directives/password-strength.directive';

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
  selector: 'app-register-page',
  imports: [
    ReactiveFormsModule,
    RouterModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    PasswordStrengthDirective
  ],
  templateUrl: './register-page.component.html',
  styleUrl: './register-page.component.css'
})
export class RegisterPageComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private authService = inject(AuthService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  formUtils = FormUtils;
  hidePassword = true;
  hidePassword2 = true;
  isSubmitting = false;

  myForm = this.fb.group(
    {
      name: [
        '',
        [Validators.required, Validators.pattern(FormUtils.namePattern)],
      ],
      email: [
        '',
        [Validators.required, Validators.pattern(FormUtils.emailPattern)]
      ],
      username: [
        '',
        [
          Validators.required,
          Validators.minLength(6),
          Validators.pattern(FormUtils.notOnlySpacesPattern)
        ],
      ],
      password: ['', [Validators.required, Validators.minLength(6)]],
      password2: ['', Validators.required],
    },
    {
      validators: [FormUtils.isFieldOneEqualFieldTwo('password', 'password2')],
    }
  );

  ngOnInit() {
    this.logInit();
    this.subscribeToFormChanges();
  }

  ngOnDestroy() {
    this.cleanup();
  }

  onSubmit() {
    if (this.isFormValid()) {
      this.processSubmit();
    } else {
      this.handleInvalidForm();
    }
  }

  togglePasswordVisibility() {
    this.hidePassword = !this.hidePassword;
  }

  togglePassword2Visibility() {
    this.hidePassword2 = !this.hidePassword2;
  }

  private logInit(): void {
    console.log('RegisterPage inicializado');
  }

  private subscribeToFormChanges(): void {
    this.myForm.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(value => {
      // console.log('Form value changed:', value);
    });
  }

  private cleanup(): void {
    this.destroy$.next();
    this.destroy$.complete();
    console.log('RegisterPage destruido y recursos limpiados');
  }

  private isFormValid(): boolean {
    return this.myForm.valid;
  }

  private processSubmit(): void {
    this.setSubmittingState(true);
    const formData = this.getFormData();
    const result = this.registerUser(formData);

    if (result.success) {
      this.handleSuccessfulRegistration(result.message);
    } else {
      this.handleFailedRegistration(result.message);
    }

    this.setSubmittingState(false);
  }

  private setSubmittingState(state: boolean): void {
    this.isSubmitting = state;
  }

  private getFormData() {
    const { name, email, username, password } = this.myForm.value;
    return { name: name!, email: email!, username: username!, password: password! };
  }

  private registerUser(userData: any) {
    return this.authService.register(userData);
  }

  private handleSuccessfulRegistration(message: string): void {
    this.showSuccessMessage(message);
    this.navigateToProfile();
  }

  private handleFailedRegistration(message: string): void {
    this.showErrorMessage(message);
  }

  private handleInvalidForm(): void {
    this.markFormAsTouched();
    this.showValidationError();
  }

  private markFormAsTouched(): void {
    this.myForm.markAllAsTouched();
  }

  private showSuccessMessage(message: string): void {
    this.snackBar.open(
      `✅ ${message}`,
      'Cerrar',
      {
        duration: 3000,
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
      '❌ Por favor, corrige los errores en el formulario',
      'Cerrar',
      {
        duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      }
    );
  }

  private navigateToProfile(): void {
    setTimeout(() => {
      this.router.navigate(['/profile']);
    }, 1000);
  }
}
