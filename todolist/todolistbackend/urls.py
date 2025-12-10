# todolistbackend/urls.py
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView, TokenObtainPairView
from . import views

urlpatterns = [
    # Authentication
    path('signup/', views.SignUpView.as_view()),
    path('login/', TokenObtainPairView.as_view()),
    path('logout/', views.LogoutView.as_view()),
    path('token/refresh/', TokenRefreshView.as_view()),
    
    # Todo Lists
    path('todolist/', views.ToDoListView.as_view()),
    path('todolist/<int:pk>/', views.ToDoListDetailView.as_view()),
    path('todolist/completed/', views.CompletedTodoListsView.as_view()),
    
    # Tasks
    path('todolist/<int:todo_list_id>/tasks/', views.TaskListView.as_view()),
    path('todolist/<int:todo_list_id>/tasks/<int:pk>/', views.TaskDetailView.as_view()),
    path('todolist/<int:todo_list_id>/complete-all/', views.MarkAllTasksCompleteView.as_view()),
]