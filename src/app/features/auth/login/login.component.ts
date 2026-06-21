import { ActivatedRoute , Router} from "@angular/router";
import { AuthService } from "../../../core/services/auth.service";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { signal,inject,DestroyRef,Component,ChangeDetectionStrategy} from '@angular/core';
import { CommonModule } from '@angular/common';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';



@Component ({
  selector: 'app-login',
  standalone : true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection : ChangeDetectionStrategy.onPush
})

export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly loginForm = this.fb.nonNullable.group({
    email: ['',[Validators.required,Validators.email]],
    password: ['', [Validators.required]]
  });

  submit() : void {
    this.errorMessage.set('');

    if(this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.loginForm.getRawValue();

    this.isLoading.set(true);

    this.authService
    .login(email,password)
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: (user) => {
        this.isLoading.set(false);

        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');

        if(returnUrl){
          this.router.navigateByUrl(returnUrl);
          return;
        }
        this.router.navigate([user.role === 'admin' ? '/admin' : '/shop']);
      },

      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('Invalid email or password');
      }
    })
  }
}

