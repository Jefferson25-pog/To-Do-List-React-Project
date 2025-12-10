from django.db import models
from django.conf import settings


class ToDoList(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='todolists')
    title = models.CharField(max_length=30)
    description = models.CharField(max_length=150, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Remove status from ToDoList - it will be calculated from tasks
    class Meta:
        ordering = ['-created_at']
    
    @property
    def status(self):
        """Calculate status based on tasks"""
        tasks = self.tasks.all()
        if not tasks.exists():
            return 'Empty'
        if all(task.completed for task in tasks):
            return 'Completed'
        return 'Incomplete'
    
    @property
    def completed_tasks_count(self):
        return self.tasks.filter(completed=True).count()
    
    @property
    def total_tasks_count(self):
        return self.tasks.count()

class Task(models.Model):
    todo_list = models.ForeignKey(ToDoList, on_delete=models.CASCADE, related_name='tasks')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title