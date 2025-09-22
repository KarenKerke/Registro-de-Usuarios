import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

import { AuthService, User } from '../../services/auth.service';

import { PasswordStrengthDirective } from '../../directives/password-strength.directive';

// Angular Material
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatTabsModule } from '@angular/material/tabs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatMenuModule } from '@angular/material/menu';
import { CommonModule } from '@angular/common';
import { FormUtils } from '../../utils/form-utils';

@Component({
  selector: 'app-profile-page',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    MatTabsModule,
    MatToolbarModule,
    MatMenuModule,
    PasswordStrengthDirective
  ],
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.css'
})
export class ProfilePageComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  formUtils = FormUtils;
  currentUser = this.authService.currentUser;
  selectedTabIndex = 0;

  // Loading states
  isUpdating = false;
  isChangingPassword = false;

  // Password visibility toggles
  hideCurrentPassword = true;
  hideNewPassword = true;
  hideConfirmPassword = true;

  // Edit form
  editForm = this.fb.group({
    name: ['', [Validators.required, Validators.pattern(FormUtils.namePattern)]],
    email: ['', [Validators.required, Validators.pattern(FormUtils.emailPattern)]],
    username: ['', [
      Validators.required,
      Validators.minLength(6),
      Validators.pattern(FormUtils.notOnlySpacesPattern)
    ]]
  });

  // Password form
  passwordForm = this.fb.group({
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  }, {
    validators: [FormUtils.isFieldOneEqualFieldTwo('newPassword', 'confirmPassword')]
  });

  ngOnInit() {
    this.logInit();
    this.loadUserData();
  }

  ngOnDestroy() {
    this.cleanup();
  }

  onUpdateProfile() {
    if (this.isEditFormValid()) {
      this.processProfileUpdate();
    } else {
      this.handleInvalidEditForm();
    }
  }

  onChangePassword() {
    if (this.isPasswordFormValid()) {
      this.processPasswordChange();
    } else {
      this.handleInvalidPasswordForm();
    }
  }

  resetEditForm() {
    this.loadUserData();
    this.goToInfoTab();
  }

   resetPasswordForm() {
     this.passwordForm.reset();
   }

  logout() {
    this.showLogoutMessage();
    this.authService.logout();
  }

  toggleCurrentPasswordVisibility() {
    this.hideCurrentPassword = !this.hideCurrentPassword;
  }

  toggleNewPasswordVisibility() {
    this.hideNewPassword = !this.hideNewPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.hideConfirmPassword = !this.hideConfirmPassword;
  }

  goToEditTab() {
    this.selectedTabIndex = 1;
  }

  private logInit(): void {
    console.log('ProfilePage inicializado');
  }

  private cleanup(): void {
    this.destroy$.next();
    this.destroy$.complete();
    console.log('ProfilePage destruido');
  }

  private loadUserData(): void {
    const user = this.getCurrentUser();
    if (user) {
      this.setEditFormData(user);
    }
  }

  private getCurrentUser(): User | null {
    return this.currentUser();
  }

  private setEditFormData(user: User): void {
    this.editForm.patchValue({
      name: user.name,
      email: user.email,
      username: user.username
    });
  }

  private isEditFormValid(): boolean {
    return this.editForm.valid;
  }

  private processProfileUpdate(): void {
    this.setUpdatingState(true);

    setTimeout(() => {
      const formData = this.getEditFormData();
      const result = this.updateUserProfile(formData);

      if (result.success) {
        this.handleSuccessfulProfileUpdate(result.message);
      } else {
        this.handleFailedProfileUpdate(result.message);
      }

      this.setUpdatingState(false);
    }, 1500);
  }

  private setUpdatingState(state: boolean): void {
    this.isUpdating = state;
  }

  private getEditFormData() {
    return this.editForm.value;
  }

  private updateUserProfile(formData: any) {
    return this.authService.updateProfile(formData);
  }

  private handleSuccessfulProfileUpdate(message: string): void {
    this.showSuccessMessage(message);
    this.goToInfoTab();
  }

  private handleFailedProfileUpdate(message: string): void {
    this.showErrorMessage(message);
  }

  private handleInvalidEditForm(): void {
    this.markEditFormAsTouched();
    this.showValidationError();
  }

  private markEditFormAsTouched(): void {
    this.editForm.markAllAsTouched();
  }

  private goToInfoTab(): void {
    this.selectedTabIndex = 0;
  }

  private isPasswordFormValid(): boolean {
    return this.passwordForm.valid;
  }

  private processPasswordChange(): void {
    this.setPasswordChangingState(true);

    setTimeout(() => {
      const passwords = this.getPasswordFormData();

      if (this.isCurrentPasswordCorrect(passwords.currentPassword)) {
        this.updatePassword(passwords.newPassword);
      } else {
        this.handleIncorrectCurrentPassword();
      }

      this.setPasswordChangingState(false);
    }, 1500);
  }

  private setPasswordChangingState(state: boolean): void {
    this.isChangingPassword = state;
  }

  private getPasswordFormData() {
    const { currentPassword, newPassword } = this.passwordForm.value;
    return {
      currentPassword: currentPassword!,
      newPassword: newPassword!
    };
  }

  private isCurrentPasswordCorrect(currentPassword: string): boolean {
    const user = this.getCurrentUser();
    return user ? user.password === currentPassword : false;
  }

  private updatePassword(newPassword: string): void {
    const result = this.authService.updateProfile({ password: newPassword });

    if (result.success) {
      this.handleSuccessfulPasswordChange();
    } else {
      this.handleFailedPasswordChange(result.message);
    }
  }

  private handleSuccessfulPasswordChange(): void {
    this.showPasswordChangeSuccessMessage();
    this.resetPasswordForm();
  }

  private handleFailedPasswordChange(message: string): void {
    this.showErrorMessage(message);
  }

  private handleIncorrectCurrentPassword(): void {
    this.showIncorrectPasswordMessage();
  }

  private handleInvalidPasswordForm(): void {
    this.markPasswordFormAsTouched();
    this.showValidationError();
  }

  private markPasswordFormAsTouched(): void {
    this.passwordForm.markAllAsTouched();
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
        duration: 3000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      }
    );
  }

  private showPasswordChangeSuccessMessage(): void {
    this.snackBar.open(
      '✅ Contraseña cambiada exitosamente',
      'Cerrar',
      {
        duration: 3000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['success-snackbar']
      }
    );
  }

  private showIncorrectPasswordMessage(): void {
    this.snackBar.open(
      '❌ La contraseña actual es incorrecta',
      'Cerrar',
      {
        duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      }
    );
  }

  private showLogoutMessage(): void {
    this.snackBar.open(
      '👋 ¡Hasta luego!',
      'Cerrar',
      {
        duration: 2000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['success-snackbar']
      }
    );
  }


}
