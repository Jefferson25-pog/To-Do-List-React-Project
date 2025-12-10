# todolistbackend/views.py
from django.shortcuts import render
from .serializers import SignUpSerializer, ToDoSerializer, TaskSerializer
from django.contrib.auth.models import User
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework import generics, status, serializers
from rest_framework.decorators import APIView
from rest_framework.response import Response
from .models import ToDoList, Task
from django.db.models import Q


# Create your views here.
class SignUpView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = SignUpSerializer


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        try:
            refresh_token = request.data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(status=status.HTTP_205_RESET_CONTENT)
        except Exception as e:
            return Response(status=status.HTTP_400_BAD_REQUEST)


# ToDoList Views
class ToDoListView(generics.ListCreateAPIView):
    serializer_class = ToDoSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Only return the authenticated user's todos
        queryset = ToDoList.objects.filter(user=self.request.user)
        
        # Filter by status if provided
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            if status_filter == 'Completed':
                queryset = queryset.filter(
                    tasks__isnull=False
                ).exclude(
                    tasks__completed=False
                ).distinct()
            elif status_filter == 'Incomplete':
                queryset = queryset.filter(
                    tasks__completed=False
                ).distinct()
            elif status_filter == 'Empty':
                queryset = queryset.filter(tasks__isnull=True)
        
        return queryset
    
    def perform_create(self, serializer):
        # Associate the todo with the current user
        serializer.save(user=self.request.user)


class ToDoListDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ToDoSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Only allow users to access their own todos
        return ToDoList.objects.filter(user=self.request.user)


# Task Views
class TaskListView(generics.ListCreateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Get tasks for a specific todo list
        todo_list_id = self.kwargs['todo_list_id']
        
        # Verify the todo list belongs to the current user
        todo_list = ToDoList.objects.filter(
            id=todo_list_id,
            user=self.request.user
        ).first()
        
        if not todo_list:
            return Task.objects.none()
        
        return Task.objects.filter(todo_list=todo_list)
    
    def perform_create(self, serializer):
        todo_list_id = self.kwargs['todo_list_id']
        todo_list = ToDoList.objects.filter(
            id=todo_list_id,
            user=self.request.user
        ).first()
        
        if todo_list:
            serializer.save(todo_list=todo_list)
        else:
            raise serializers.ValidationError("Todo list not found or access denied")


class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Only allow users to access their own tasks
        return Task.objects.filter(todo_list__user=self.request.user)


# Special endpoint to mark all tasks as complete
class MarkAllTasksCompleteView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request, todo_list_id):
        try:
            todo_list = ToDoList.objects.get(
                id=todo_list_id,
                user=request.user
            )
            
            # Update all tasks in this list to completed
            updated_count = todo_list.tasks.filter(completed=False).update(completed=True)
            
            return Response({
                'message': f'Marked {updated_count} tasks as complete',
                'todo_list_id': todo_list_id
            })
        except ToDoList.DoesNotExist:
            return Response(
                {'error': 'Todo list not found or access denied'},
                status=status.HTTP_404_NOT_FOUND
            )


# Completed lists view
class CompletedTodoListsView(generics.ListAPIView):
    serializer_class = ToDoSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Get all todo lists where all tasks are completed
        return ToDoList.objects.filter(
            user=self.request.user,
            tasks__isnull=False
        ).exclude(
            tasks__completed=False
        ).distinct()