import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})

export class AuthService {
  private currentUserSignal = signal<User | null>(null);
  private readonly USERS_KEY = 'registered_users';
  private readonly CURRENT_USER_KEY = 'current_user';

  constructor(private router: Router) {
    this.loadCurrentUser();
  }

  get currentUser() {
    return this.currentUserSignal.asReadonly();
  }

  get isAuthenticated() {
    return this.currentUserSignal() !== null;
  }

  register(userData: Omit<User, 'id' | 'createdAt'>): { success: boolean; message: string } {
    const users = this.getStoredUsers();

    if (this.emailExists(users, userData.email)) {
      return { success: false, message: 'El email ya está registrado' };
    }

    if (this.usernameExists(users, userData.username)) {
      return { success: false, message: 'El username ya está en uso' };
    }

    const newUser = this.createNewUser(userData);
    this.saveUser(users, newUser);
    this.loginUser(newUser);

    return { success: true, message: 'Usuario registrado exitosamente' };
  }

  login(email: string, password: string): { success: boolean; message: string } {
    const users = this.getStoredUsers();
    const user = this.findUserByCredentials(users, email, password);

    if (user) {
      this.loginUser(user);
      return { success: true, message: 'Login exitoso' };
    } else {
      return { success: false, message: 'Email o contraseña incorrecta' };
    }
  }

  logout(): void {
    this.currentUserSignal.set(null);
    this.removeCurrentUserFromStorage();
    this.router.navigate(['/login']);
  }

  updateProfile(updatedData: Partial<User>): { success: boolean; message: string } {
    const currentUser = this.currentUserSignal();
    if (!currentUser) {
      return { success: false, message: 'Usuario no autenticado' };
    }

    const users = this.getStoredUsers();
    const userIndex = this.findUserIndex(users, currentUser.id);

    if (userIndex === -1) {
      return { success: false, message: 'Usuario no encontrado' };
    }

    if (this.hasEmailConflict(users, updatedData.email, currentUser)) {
      return { success: false, message: 'El email ya está en uso' };
    }

    if (this.hasUsernameConflict(users, updatedData.username, currentUser)) {
      return { success: false, message: 'El username ya está en uso' };
    }

    const updatedUser = this.mergeUserData(currentUser, updatedData);
    this.updateUserInStorage(users, userIndex, updatedUser);
    this.loginUser(updatedUser);

    return { success: true, message: 'Perfil actualizado exitosamente' };
  }

  private getStoredUsers(): User[] {
    const stored = localStorage.getItem(this.USERS_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  private emailExists(users: User[], email: string): boolean {
    return users.some(user => user.email === email);
  }

  private usernameExists(users: User[], username: string): boolean {
    return users.some(user => user.username === username);
  }

  private createNewUser(userData: Omit<User, 'id' | 'createdAt'>): User {
    return {
      ...userData,
      id: this.generateId(),
    };
  }

  private saveUser(users: User[], newUser: User): void {
    users.push(newUser);
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  }

  private findUserByCredentials(users: User[], email: string, password: string): User | undefined {
    return users.find(u => u.email === email && u.password === password);
  }

  private loginUser(user: User): void {
    this.currentUserSignal.set(user);
    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
  }

  private removeCurrentUserFromStorage(): void {
    localStorage.removeItem(this.CURRENT_USER_KEY);
  }

  private loadCurrentUser(): void {
    const stored = localStorage.getItem(this.CURRENT_USER_KEY);
    if (stored) {
      this.currentUserSignal.set(JSON.parse(stored));
    }
  }

  private findUserIndex(users: User[], userId: string): number {
    return users.findIndex(u => u.id === userId);
  }

  private hasEmailConflict(users: User[], email: string | undefined, currentUser: User): boolean {
    return email !== undefined &&
           email !== currentUser.email &&
           this.emailExists(users, email);
  }

  private hasUsernameConflict(users: User[], username: string | undefined, currentUser: User): boolean {
    return username !== undefined &&
           username !== currentUser.username &&
           this.usernameExists(users, username);
  }

  private mergeUserData(currentUser: User, updatedData: Partial<User>): User {
    return { ...currentUser, ...updatedData };
  }

  private updateUserInStorage(users: User[], userIndex: number, updatedUser: User): void {
    users[userIndex] = updatedUser;
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }
}
