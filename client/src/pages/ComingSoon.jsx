import React from 'react';

const ComingSoon = ({ moduleName }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center' }}>
      <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🚧</div>
      <h1>{moduleName} Module</h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', marginTop: '1rem' }}>
        This module is currently under construction. You can easily build this page using the reusable <code style={{ color: 'var(--primary-color)' }}>CrudPage</code> component!
      </p>
    </div>
  );
};

export default ComingSoon;
