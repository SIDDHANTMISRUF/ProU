export function errorHandler(err, req, res, next) {
  console.error('Error:', err);
  
  if (err.type === 'validation') {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.details
    });
  }
  
  if (err.code === 'SQLITE_CONSTRAINT') {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({
        error: 'Resource already exists',
        details: 'A record with this information already exists'
      });
    }
    if (err.message.includes('FOREIGN KEY')) {
      return res.status(400).json({
        error: 'Invalid reference',
        details: 'The referenced resource does not exist'
      });
    }
  }
  
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
}