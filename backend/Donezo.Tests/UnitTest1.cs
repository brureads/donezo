using System;
using Xunit;
using Donezo.Domain.Entities;
using TaskStatus = Donezo.Domain.Enums.TaskStatus;

namespace Donezo.Tests;

public class UnitTest1
{
    [Fact]
    public void Task_WithExpiredDueDate_ShouldBeOverdue()
    {
        var task = new TaskItem
        {
            DueDate = DateTime.UtcNow.AddDays(-1),
            Status = TaskStatus.Pending
        };

        Assert.True(task.IsOverdue);
    }

    [Fact]
    public void Task_WithFutureDueDate_ShouldNotBeOverdue()
    {
        var task = new TaskItem
        {
            DueDate = DateTime.UtcNow.AddDays(1),
            Status = TaskStatus.Pending
        };

        Assert.False(task.IsOverdue);
    }

    [Fact]
    public void Task_WithoutDueDate_ShouldNotBeOverdue()
    {
        var task = new TaskItem
        {
            DueDate = null,
            Status = TaskStatus.Pending
        };

        Assert.False(task.IsOverdue);
    }

    [Fact]
    public void CompletedTask_ShouldNotBeOverdue()
    {
        var task = new TaskItem
        {
            DueDate = DateTime.UtcNow.AddDays(-1),
            Status = TaskStatus.Completed
        };

        Assert.False(task.IsOverdue);
    }

    [Fact]
    public void NewTask_ShouldHavePendingStatus()
    {
        var task = new TaskItem();

        Assert.Equal(TaskStatus.Pending, task.Status);
    }
}