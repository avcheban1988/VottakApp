import React from 'react';
import styles from './Input.module.css';

type InputType = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search' | 'time' | 'date';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  type?: InputType;
  label?: string;
  error?: boolean;
  helperText?: string;
  className?: string;
}

const Input: React.FC<InputProps> = ({
  type = 'text',
  label,
  error,
  helperText,
  className = '',
  ...props
}) => {
  const hasError = Boolean(error);
  const id = props.id || `input-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className={styles.wrapper}>
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}
      <input
        type={type}
        id={id}
        className={`${styles.input} ${hasError ? styles.error : ''} ${className}`}
        aria-invalid={hasError}
        {...props}
      />
      {(hasError || helperText) && (
        <div className={styles.helperText}>{error || helperText}</div>
      )}
    </div>
  );
};

export default Input;

/*


import React, { useState } from 'react';
import Input from './Input';

const App: React.FC = () => {
  const [name, setName] = useState('');
  const [touched, setTouched] = useState(false);

  const error = name.trim() === '' && touched ? 'Имя обязательно' : '';

  return (
    <div style={{ maxWidth: '400px', margin: '2rem auto' }}>
      <Input
        label="Ваше имя"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => setTouched(true)}
        placeholder="Введите имя"
        error={error}
        required
      />
    </div>
  );
};

export default App;

*/