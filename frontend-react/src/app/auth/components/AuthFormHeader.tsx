type AuthFormHeaderProps = {
  title: string;
  description?: string;
};

export function AuthFormHeader({ title, description }: AuthFormHeaderProps) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <h1
        className="text-2xl font-bold"
        data-test="auth-form__title"
      >
        {title}
      </h1>
      {description ? (
        <p className="text-sm text-balance text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}
