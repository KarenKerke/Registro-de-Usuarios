import { Directive, ElementRef, Input, Renderer2, OnDestroy } from '@angular/core';
import { NgControl } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

@Directive({
  selector: '[appPasswordStrength]',
})
export class PasswordStrengthDirective implements OnDestroy {
  @Input() showStrengthIndicator = true;

  private destroy$ = new Subject<void>();
  private strengthIndicator?: HTMLElement;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    private ngControl: NgControl
  ) {

    setTimeout(() => {
      this.init();
    }, 0);
  }

  ngOnDestroy() {
    this.cleanup();
  }

  private init(): void {
    this.setupPasswordStrengthValidation();
  }

  private cleanup(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.removeStrengthIndicator();
  }

  private setupPasswordStrengthValidation(): void {

    if (!this.ngControl?.valueChanges) {
      return;
    }

    if (this.showStrengthIndicator) {
      this.createStrengthIndicator();
    }

    this.ngControl.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(value => {
      this.updateStrengthIndicator(value || '');
    });
  }

  private createStrengthIndicator(): void {
    this.strengthIndicator = this.renderer.createElement('div');
    this.renderer.addClass(this.strengthIndicator, 'password-strength-indicator');
    this.setIndicatorStyles();
    this.insertIndicator();
  }

  private setIndicatorStyles(): void {
    if (!this.strengthIndicator) return;

    this.renderer.setStyle(this.strengthIndicator, 'margin-top', '8px');
    this.renderer.setStyle(this.strengthIndicator, 'font-size', '12px');
  }

  private insertIndicator(): void {
    if (!this.strengthIndicator) return;

    const parent = this.el.nativeElement.parentElement;
    const nextSibling = this.el.nativeElement.nextSibling;
    this.renderer.insertBefore(
      parent,
      this.strengthIndicator,
      nextSibling
    );
  }

  private removeStrengthIndicator(): void {
    if (this.strengthIndicator) {
      this.renderer.removeChild(this.el.nativeElement.parentElement, this.strengthIndicator);
    }
  }

  private updateStrengthIndicator(password: string): void {
    if (!this.strengthIndicator) return;

    const strength = this.calculatePasswordStrength(password);
    const strengthText = this.getStrengthText(strength);
    const strengthColor = this.getStrengthColor(strength);

    this.setIndicatorContent(strengthText, strengthColor);
  }

  private setIndicatorContent(text: string, color: string): void {
    if (!this.strengthIndicator) return;

    this.renderer.setProperty(this.strengthIndicator, 'textContent', text);
    this.renderer.setStyle(this.strengthIndicator, 'color', color);
  }

  private calculatePasswordStrength(password: string): number {
    let score = 0;

    if (this.hasMinLength(password)) score += 1;
    if (this.hasLowerCase(password)) score += 1;
    if (this.hasUpperCase(password)) score += 1;
    if (this.hasNumbers(password)) score += 1;
    if (this.hasSpecialChars(password)) score += 1;

    return score;
  }

  private hasMinLength(password: string): boolean {
    return password.length >= 8;
  }

  private hasLowerCase(password: string): boolean {
    return /[a-z]/.test(password);
  }

  private hasUpperCase(password: string): boolean {
    return /[A-Z]/.test(password);
  }

  private hasNumbers(password: string): boolean {
    return /[0-9]/.test(password);
  }

  private hasSpecialChars(password: string): boolean {
    return /[^A-Za-z0-9]/.test(password);
  }

  private getStrengthText(strength: number): string {
    const strengthTexts = {
      0: 'Contraseña muy débil',
      1: 'Contraseña muy débil',
      2: 'Contraseña débil',
      3: 'Contraseña media',
      4: 'Contraseña fuerte',
      5: 'Contraseña muy fuerte'
    };

    return strengthTexts[strength as keyof typeof strengthTexts] || '';
  }

  private getStrengthColor(strength: number): string {
    const strengthColors = {
      0: '#f44336',
      1: '#f44336',
      2: '#ff9800',
      3: '#ffc107',
      4: '#4caf50',
      5: '#2e7d32'
    };

    return strengthColors[strength as keyof typeof strengthColors] || '#666';
  }
}
