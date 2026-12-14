import { useEffect, useState } from 'react';

export const Navigation = () => {
  // The small name in the menu only shows once the big one has scrolled away
  const [showName, setShowName] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setShowName(!entry.isIntersecting),
      { rootMargin: '-40px 0px 0px 0px' }
    );
    observer.observe(document.getElementById('site-name'));
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      id='menu'
      className={`navbar navbar-default navbar-fixed-top ${showName ? 'show-name' : ''}`}
    >
      <div className='container'>
        <div className='navbar-header'>
          <button
            type='button'
            className='navbar-toggle collapsed'
            data-toggle='collapse'
            data-target='#bs-example-navbar-collapse-1'
          >
            {' '}
            <span className='sr-only'>Toggle navigation</span>{' '}
            <span className='icon-bar'></span>{' '}
            <span className='icon-bar'></span>{' '}
            <span className='icon-bar'></span>{' '}
          </button>
          <a className='navbar-brand page-scroll' href='#page-top'>
            Rosie Babbra
          </a>{' '}
        </div>

        <div
          className='collapse navbar-collapse'
          id='bs-example-navbar-collapse-1'
        >
          <ul className='nav navbar-nav navbar-right'>
            {/* <li>
              <a href='#about' className='page-scroll'>
                ABOUT
              </a>
            </li> */}
            <li>
              <a href='#gallery' className='page-scroll'>
                GALLERY
              </a>
            </li>
            <li>
              <a href='#contact' className='page-scroll'>
                CONTACT
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}
