// src/components/MarkdownContent/MarkdownContent.tsx
import React from 'react';
import ReactMarkdown from 'react-markdown';
import styles from './MarkdownContent.module.css';

interface MarkdownContentProps {
  children: string;
}

const MarkdownContent: React.FC<MarkdownContentProps> = ({ children }) => {
  return (
    <div className={styles.markdownContent}>
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  );
};

export default MarkdownContent;