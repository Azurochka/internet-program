import { Component } from 'react'
import { Link } from 'react-router'

// Ошибка в одной странице не превращает всё приложение в белый экран.
// В каркасе стоит key={адрес страницы}: при переходе граница создаётся заново.
export class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="state state-error" role="alert">
          <h1>Что-то пошло не так</h1>
          <p>Страница не открылась из-за ошибки в приложении.</p>
          <Link to="/" className="button">На главную</Link>
        </div>
      )
    }
    return this.props.children
  }
}
